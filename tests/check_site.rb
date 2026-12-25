require 'nokogiri'
require 'uri'
require 'pathname'
require 'yaml'
require 'date'
require 'kramdown'
require 'kramdown-parser-gfm'

root = File.expand_path(ARGV[0] || '_site')
prefix = ENV.fetch('BASEURL', '')
errors = []
publications = YAML.load_file('_data/publications.yml')
visible, hidden = publications.partition { |paper| paper['public'] == true }
hidden.each do |paper|
  errors << "Unlisted figure in build: #{paper['figure']}" if paper['figure'] && File.file?(root + paper['figure'])
end
post_languages = Dir.glob('_posts/**/*.md').map do |file|
  frontmatter = File.read(file).match(/\A---\s*\n(.*?)\n---\s*\n/m)
  YAML.safe_load(frontmatter[1], permitted_classes: [Date, Time]).fetch('lang', 'zh')
end
files = Dir.glob("#{root}/**/*.html")
raise 'No generated HTML' if files.empty?
files.each do |file|
  document = Nokogiri::HTML(File.read(file))
  relative = file.delete_prefix(root)
  document.css('a[href], img[src], script[src], link[href]').each do |node|
    value = node['href'] || node['src']
    next if value.nil? || value.empty? || value.match?(/\A(?:[a-z]+:|\/\/)/i)
    pathname, fragment = value.split('#', 2)
    pathname = URI::DEFAULT_PARSER.unescape(pathname.split('?', 2).first.to_s)
    target = if pathname.empty?
               file
             elsif pathname.start_with?('/')
               if !prefix.empty? && !pathname.start_with?("#{prefix}/")
                 errors << "Base URL missing: #{relative}: #{value}"
               end
               root + pathname.delete_prefix(prefix)
             else
               File.expand_path(pathname, File.dirname(file))
             end
    target = File.join(target, 'index.html') if File.directory?(target)
    unless File.file?(target)
      errors << "Broken local link: #{relative}: #{value}"
      next
    end
    if fragment && !fragment.empty? && File.extname(target) == '.html'
      anchor = URI::DEFAULT_PARSER.unescape(fragment)
      target_doc = target == file ? document : Nokogiri::HTML(File.read(target))
      errors << "Missing anchor: #{relative}: #{value}" unless target_doc.css('[id]').any? { |n| n['id'] == anchor }
    end
  end
  next unless relative.match?(%r{/(en|zh)/posts/})
  if (alternate = document.at_css('a.language[hreflang]'))
    counterpart = Nokogiri::HTML(File.read(root + alternate['href'].delete_prefix(prefix) + 'index.html'))
    backlink = counterpart.at_css('a.language[hreflang]')
    errors << "Non-reciprocal translation: #{relative}" unless backlink && backlink['href'] == prefix + relative.delete_suffix('index.html')
  end
  errors << "Missing article body: #{relative}" unless document.at_css('.prose')&.text&.length.to_i > 100
end
%w[en zh].each do |lang|
  homepage = Nokogiri::HTML(File.read("#{root}/#{lang}/index.html"))
  titles = homepage.css('.publications li h3').map { |title| title.text.strip }
  errors << "Wrong public papers: #{lang}" unless titles == visible.map { |paper| paper['title'] }
  feed = Nokogiri::XML(File.read("#{root}/#{lang}/feed.xml")) { |config| config.strict }
  errors << "Wrong feed count: #{lang}" unless feed.xpath('//*[local-name()="entry"]').size == [post_languages.count(lang), 20].min
  Dir.glob("#{root}/#{lang}/posts/*/index.html").each do |file|
    html = File.read(file)
    errors << "Remote COS image: #{file}" if html.include?('cos.ap-shanghai.myqcloud.com')
  end
end
qwen = Nokogiri::HTML(File.read("#{root}/zh/posts/qwen-cfff-finetuning/index.html"))
errors << 'Liquid consumed code placeholders' unless qwen.css('code').text.include?('{{NAME}}')
legacy_posts = YAML.load_file('_data/legacy_posts.yml').to_h { |entry| [entry['file'], entry['key']] }
block_count = 0
Dir.glob('_posts/**/*.md').each do |file|
  source = File.read(file)
  frontmatter = source.match(/\A---\s*\n(.*?)\n---\s*\n/m)
  data = YAML.safe_load(frontmatter[1], permitted_classes: [Date, Time])
  lang = data.fetch('lang', 'zh')
  key = data['translation_key'] || legacy_posts.fetch(File.basename(file))
  body = source[frontmatter.end(0)..]
  reference = Nokogiri::HTML(Kramdown::Document.new(body, input: 'GFM', syntax_highlighter: nil).to_html)
  expected = reference.css('pre > code').map(&:text)
  rendered = Nokogiri::HTML(File.read("#{root}/#{lang}/posts/#{key}/index.html"))
  actual = rendered.css('.prose .rouge-code > pre').map(&:text)
  errors << "Code whitespace/content changed: #{file}" unless expected == actual
  errors << "Missing copy controls: #{file}" unless rendered.css('.prose .code-header button').size == expected.size
  block_count += actual.size
end
%w[en zh].each do |lang|
  homepage = Nokogiri::HTML(File.read("#{root}/#{lang}/index.html"))
  errors << "Profile photo still has loading animation: #{lang}" unless homepage.at_css('img.portrait') && homepage.css('.academic .shimmer, .academic .popup').empty?
end
abort errors.join("\n") unless errors.empty?
puts "PASS: #{files.size} pages and #{block_count} code blocks; links, languages, feeds, images, exact code whitespace, copy controls, static profile photos."
