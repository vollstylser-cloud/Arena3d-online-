ARENA 3D ONLINE — SERVER PACKAGE

Files:
- server.js: web server, room directory API and PeerJS signaling server
- package.json: Node.js dependencies and start command
- public/index.html: fixed Arena 3D game

DEPLOY ON RENDER:
1. Upload ALL files and folders in this package to the ROOT of a GitHub repository.
   Keep index.html inside the public folder.
2. In Render choose New + > Web Service and connect that GitHub repository.
3. Runtime: Node. Build Command: npm install. Start Command: npm start.
4. Deploy. Open the Render website URL. Do not open the HTML as a local file.

The room directory is kept in memory and is cleared when the service restarts.
