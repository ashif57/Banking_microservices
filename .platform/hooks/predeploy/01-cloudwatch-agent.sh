#!/bin/bash
set -e

CONFIG_DIR="/opt/aws/amazon-cloudwatch-agent/etc"
CONFIG_FILE="${CONFIG_DIR}/amazon-cloudwatch-agent.json"

mkdir -p "${CONFIG_DIR}"

cat > "${CONFIG_FILE}" <<'EOF'
{
  "metrics": {
    "namespace": "CWAgent",
    "append_dimensions": {
      "AutoScalingGroupName": "${aws:AutoScalingGroupName}",
      "InstanceId": "${aws:InstanceId}"
    },
    "metrics_collected": {
      "mem": {
        "measurement": [
          "mem_used_percent"
        ]
      },
      "disk": {
        "measurement": [
          "used_percent"
        ],
        "resources": [
          "/"
        ]
      }
    }
  }
}
EOF

# Stop any existing agent
systemctl stop amazon-cloudwatch-agent || true

# Apply configuration and start the agent
/opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
  -a fetch-config \
  -m ec2 \
  -c file:${CONFIG_FILE} \
  -s

# Enable on boot
systemctl enable amazon-cloudwatch-agent

echo "CloudWatch Agent configured successfully."