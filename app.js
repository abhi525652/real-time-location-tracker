const express = require("express");
const app = express();
const path =require("path");

const http =require("http");

const socketio = require("socket.io");
const server = http.createServer(app);
const io = socketio(server);

app.set("view engine","ejs");
app.use(express.static(path.join(__dirname, "public")));
//set is changed into use


//testing purpose
app.get("/test", (req, res) => {
  res.sendFile(path.join(__dirname, "public/css/style.css"));
});


//testing purpose
app.use("/css", express.static(path.join(__dirname, "public/css")));
app.use("/js", express.static(path.join(__dirname, "public/js")));

io.on("connection",function(socket){

    
    socket.on("send-location",function(data){
       
        io.emit("receive-location",{ id:socket.id, ...data})
    
});
    socket.on("disconnect",function(){
      
        io.emit("user-disconnected",socket.id);
    });
    
});

const port =3000;

app.get("/" , function (req,res){
    res.render("index");
});

server.listen(port, () =>{
    console.log(`Server running on port ${port}`);
});