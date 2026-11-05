---
title: Deploying Dify with Nginx and HTTPS
date: 2024-12-02 16:00:00 +0800
lang: en
translation_key: deploying-dify
categories: [LLM, Agent]
tags: [dify, LLM, Agent]
summary: Notes on a Dify 0.8.0 deployment on Tencent Cloud, including DNS, TLS certificates, and Nginx reverse proxy configuration.
---

## 1. Background

[Dify](https://docs.dify.ai/) is an open-source platform for building LLM applications. It brings together model integration, prompt orchestration, retrieval-augmented generation, agents, and workflows, with a web interface and APIs.

For this deployment, I used the Dify application image on a Tencent Cloud lightweight server. The installed version was **Dify 0.8.0**, with the application under `/home/lighthouse/dify`.

## 2. Domain configuration

After creating the instance, the application could be reached at the server's IP address with the `/apps` path. I then configured the domain's DNS record to point to the server.

The configuration below uses `dify.example.com` as a placeholder in place of the original deployment domain.

## 3. TLS certificates and Nginx

I requested an SSL certificate from Tencent Cloud, downloaded the Nginx certificate bundle, and uploaded it to the server. Dify used Nginx as its reverse proxy.

With administrator privileges, create a certificate directory under the Nginx configuration directory:

```sh
cd /home/lighthouse/dify/docker/nginx/conf.d
mkdir cacerts
```

Extract the downloaded archive and move the certificate and key into that directory. In this example, the files are named `dify.example.com_bundle.pem` and `dify.example.com.key`.

The relevant `default.conf` configuration was:

```nginx
server {
    listen 443 ssl;
    server_name dify.example.com;
    ssl_certificate /etc/nginx/conf.d/cacerts/dify.example.com_bundle.pem;
    ssl_certificate_key /etc/nginx/conf.d/cacerts/dify.example.com.key;
    access_log /etc/nginx/conf.d/logs/access.log main;
    error_log /etc/nginx/conf.d/logs/error.log info;

    location /console/api {
        proxy_pass http://api:5001;
        include proxy.conf;
    }
    location /api {
        proxy_pass http://api:5001;
        include proxy.conf;
    }
    location /v1 {
        proxy_pass http://api:5001;
        include proxy.conf;
    }
    location / {
        proxy_pass http://web:3000;
        include proxy.conf;
    }
}
```

The certificate paths must match the paths **inside the Nginx container**, not just their locations on the host.

## 4. Rebuild and reload

From the directory containing the Compose configuration, rebuild and start the containers:

```sh
docker compose up --build -d
```

Find the Nginx container name, then reload its configuration:

```sh
docker ps -a
docker exec <nginx-container-name> nginx -s reload
```

Once DNS resolution and the certificate configuration were in place, the application was accessible through HTTPS.
