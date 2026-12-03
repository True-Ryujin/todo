# Simple Todo app for the AWS auto-scaling project

Plain Node.js (no npm install, no database) + one HTML file. Todos are saved in the browser (localStorage),
so every EC2 instance is stateless.

Routes: `/` app, `/health` ALB health check, `/api/info` instance ID + AZ, `/heavy?ms=100` CPU burner.
Runs on port 80, so the security groups from the basic guide stay the same.

## Run locally
    PORT=3000 node server.js      # http://localhost:3000

## Deploy
1. Push this folder to GitHub.
2. Temp EC2 (AL2023, sg-web): edit REPO in deploy/setup-ami.sh and run it. Check `curl localhost/health`.
3. Create AMI `todo-ami`, terminate the temp instance.
4. Launch Template: todo-ami, t2/t3.micro, sg-web (user data optional: deploy/userdata.sh).
5. Target group: HTTP 80, health check path /health.
6. ASG: min 2 / desired 2 / max 4, ELB health checks, grace 120 s, target tracking CPU = 70.

## Load test
    ab -n 30000 -c 30 http://YOUR_ALB_DNS/heavy
