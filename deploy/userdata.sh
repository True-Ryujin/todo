#!/bin/bash
# OPTIONAL Launch Template user data: pull the latest code at each boot.
sudo -u ec2-user git -C /opt/todo pull || true
systemctl restart todo
