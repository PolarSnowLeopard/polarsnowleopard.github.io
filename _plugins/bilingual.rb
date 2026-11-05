module Bilingual
  class Generator < Jekyll::Generator
    safe true
    priority :highest

    def page(site, path, data)
      generated = Jekyll::PageWithoutAFile.new(site, site.source, path, 'index.html')
      generated.data = data
      site.pages << generated
    end

    def generate(site)
      # Theme-provided utility pages use root permalinks that conflict with our bilingual versions.
      site.pages.reject! { |item| %w[assets/404.html assets/feed.xml assets/robots.txt assets/js/data/search.json].include?(item.path) }
      legacy = site.data.fetch('legacy_posts').to_h { |entry| [entry['file'], entry] }
      pairs = {}
      site.posts.docs.each do |post|
        old = legacy[File.basename(post.path)]
        post.data['translation_key'] ||= old && old['key']
        key = post.data['translation_key']
        lang = post.data['lang']
        raise "Missing translation_key or invalid lang: #{post.path}" unless key && %w[en zh].include?(lang)
        raise "Duplicate translation: #{key}/#{lang}" if pairs[[key, lang]]
        pairs[[key, lang]] = post
        post.data['permalink'] = "/#{lang}/posts/#{key}/"
        post.data['summary'] ||= old && old['summary']
        post.data['en_title'] ||= old && old['en_title']
        post.data['section'] = 'blog'
        if old
          # Keep historical title routes and normalized slug aliases.
          [old['old_slug'], Jekyll::Utils.slugify(old['old_slug'])].uniq.each do |slug|
            page(site, "posts/#{slug}", { 'layout' => 'redirect', 'target' => post.data['permalink'] })
          end
        end
      end
      site.posts.docs.each do |post|
        other = post.data['lang'] == 'en' ? 'zh' : 'en'
        translated = pairs[[post.data['translation_key'], other]]
        post.data['alternate_url'] = translated && translated.data['permalink']
      end
      %w[en zh].each do |lang|
        other = lang == 'en' ? 'zh' : 'en'
        strings = site.data['i18n'][lang]
        page(site, lang, { 'layout' => 'academic', 'lang' => lang, 'title' => strings['name'], 'section' => 'home', 'alternate_url' => "/#{other}/" })
        %w[blog categories tags archives].each do |section|
          page(site, "#{lang}/#{section}", { 'layout' => section == 'blog' ? 'home' : 'listing', 'lang' => lang, 'title' => strings[section], 'section' => 'blog', 'view' => section, 'alternate_url' => "/#{other}/#{section}/" })
        end
      end
      %w[blog categories tags archives about].each do |path|
        target = path == 'about' ? '/zh/' : "/zh/#{path}/"
        page(site, path, { 'layout' => 'redirect', 'target' => target })
      end
      %w[categories tags].each do |kind|
        site.posts.docs.select { |post| post.data['lang'] == 'zh' }
            .flat_map { |post| post.data[kind] || [] }.uniq.each do |term|
          slug = Jekyll::Utils.slugify(term)
          page(site, "#{kind}/#{slug}", { 'layout' => 'redirect', 'target' => "/zh/#{kind}/##{slug}" })
        end
      end
    end
  end
end
