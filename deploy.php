<?php

namespace Deployer;

require 'recipe/common.php';

set('application', 'all-saints-church-dunham');
set('repository', 'https://github.com/outofcontrol/all-saints-church-dunham.git');
set('branch', 'main');
set('keep_releases', 5);

// Server details stay out of this public repository. See hosts.example.yml.
if (! is_file(__DIR__ . '/hosts.yml')) {
    throw new \RuntimeException('hosts.yml is missing. Copy hosts.example.yml to hosts.yml and fill it in.');
}

import(__DIR__ . '/hosts.yml');

// Cloudflare caches CSS, JavaScript and images at the edge by URL, but not HTML.
// A new revision in each asset URL makes every deploy a cache miss.
desc('Adds the git revision to asset URLs');
task('deploy:version_assets', function () {
    $page = '{{release_path}}/public/index.html';
    $version = substr(get('release_revision'), 0, 12);

    run("sed -E -i.bak 's#(href|src)=\"((css|js|images)/[^\"?]+)\"#\\1=\"\\2?v=$version\"#g' $page && rm $page.bak");
    run("grep -q 'css/site.css?v=$version' $page");
});

after('deploy:update_code', 'deploy:version_assets');
after('deploy:failed', 'deploy:unlock');
