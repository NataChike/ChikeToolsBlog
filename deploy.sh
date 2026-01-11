#!/bin/bash
set -e

echo "=== Hugo build ==="
hugo

echo "=== Deploy to /var/www/blog ==="
sudo rsync -av --delete public/ /var/www/blog/

echo "=== Done ==="

