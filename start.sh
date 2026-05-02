#!/bin/bash

export PATH="/nix/store/c3l5axlpfsvn0cj281si9dqvncai0r3n-mongodb-7.0.16/bin:$PATH"
export NODE_PATH="/nix/store/1lagpgadaybvs1n2312gysg2phjk89y8-nodejs-20.20.0-wrapped/bin"
export PATH="$NODE_PATH:$PATH"

mkdir -p /tmp/mongodb-data /tmp/mongodb-logs

if ! pgrep -x mongod > /dev/null; then
  mongod --dbpath /tmp/mongodb-data --logpath /tmp/mongodb-logs/mongod.log --fork --port 27017 --bind_ip 127.0.0.1
  sleep 2
  echo "MongoDB started"
fi

PORT=5001 node backend/server.js &
BACKEND_PID=$!
echo "Backend started on port 5001 (PID $BACKEND_PID)"

sleep 2

PORT=5000 npm start --prefix frontend
