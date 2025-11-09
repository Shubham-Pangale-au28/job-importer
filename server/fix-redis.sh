#!/bin/bash

echo "Redis Connection Troubleshooter"
echo "-----------------------------"

# Check if Redis is running
echo "1. Checking Redis process..."
if pgrep -x "redis-server" > /dev/null; then
    echo "✓ Redis is running"
    REDIS_PID=$(pgrep -x "redis-server")
    echo "  Process ID: $REDIS_PID"
else
    echo "✗ Redis is not running"
fi

# Try to connect without password
echo -e "\n2. Testing connection without password..."
if redis-cli ping > /dev/null 2>&1; then
    echo "✓ Connected without password"
else
    echo "✗ Connection failed without password"
fi

# Check Redis config location
echo -e "\n3. Checking Redis configuration..."
if [ -f "/etc/redis/redis.conf" ]; then
    echo "Found config at: /etc/redis/redis.conf"
    echo "Password setting in config:"
    grep "requirepass" /etc/redis/redis.conf || echo "No password requirement found"
else
    echo "No Redis config found at /etc/redis/redis.conf"
fi

# Try to reset password
echo -e "\n4. Would you like to:"
echo "  1) Remove Redis password requirement"
echo "  2) Set a new simple password"
echo "  3) Exit"
read -p "Choose (1-3): " choice

case $choice in
    1)
        echo "Attempting to remove password..."
        redis-cli CONFIG SET requirepass "" && redis-cli CONFIG REWRITE
        echo "Done. Try restarting your application now."
        ;;
    2)
        echo "Setting password to 'password123'..."
        redis-cli CONFIG SET requirepass "password123" && redis-cli CONFIG REWRITE
        echo "Done. Update your .env REDIS_PASSWORD=password123"
        ;;
    3)
        echo "Exiting..."
        ;;
esac