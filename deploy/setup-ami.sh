#!/bin/bash
# Run ONCE on a temporary Amazon Linux 2023 instance, then create the AMI from it.
# Edit REPO first (or upload the folder with scp to /opt/todo and skip the clone).
set -e
REPO="https://github.com/YOUR_USER/todo.git"

sudo dnf install -y nodejs git
sudo git clone "$REPO" /opt/todo
sudo chown -R ec2-user:ec2-user /opt/todo

sudo cp /opt/todo/deploy/todo.service /etc/systemd/system/todo.service
sudo systemctl daemon-reload
sudo systemctl enable --now todo
echo "Test: curl localhost/health  -> then Actions > Image and templates > Create image"
