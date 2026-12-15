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

after('deploy:failed', 'deploy:unlock');
