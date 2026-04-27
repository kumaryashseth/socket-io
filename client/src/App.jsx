import React, { useEffect, useMemo, useState } from "react";
import io from "socket.io-client";
import {
  Container,
  TextField,
  Button,
  Typography,
  Paper,
  Box
} from "@mui/material";

const App = () => {
  const socket = useMemo(() => io("http://localhost:3000"), []);

  const [message, setMessage] = useState("");
  const [room, setRoom] = useState("");
  const [socketId, setSocketId] = useState("");
  const [messages, setMessages] = useState([]);

  // Join Room
  const joinRoomHandler = () => {
    if (!room.trim()) return;

    socket.emit("join-room", room);
    console.log("Joined Room:", room);
  };

  // Send Message
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!message.trim()) return;

    socket.emit("message", {
      message,
      room
    });

    setMessage("");
  };

  useEffect(() => {
    socket.on("connect", () => {
      setSocketId(socket.id);
      console.log("Connected:", socket.id);
    });

    socket.on("welcome", (id) => {
      setSocketId(id);
    });

    socket.on("receive-message", (data) => {
      console.log(data);

      setMessages((prev) => [...prev, data]);
    });

    return () => {
      socket.off("connect");
      socket.off("welcome");
      socket.off("receive-message");
      socket.disconnect();
    };
  }, [socket]);

  return (
    <Container maxWidth="sm" sx={{ mt: 4 }}>
      <Paper elevation={4} sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          My ID: {socketId}
        </Typography>

        {/* Room Input */}
        <TextField
          fullWidth
          label="Enter Room (Optional)"
          value={room}
          onChange={(e) => setRoom(e.target.value)}
          sx={{ mb: 2 }}
        />

        <Button
          fullWidth
          variant="contained"
          onClick={joinRoomHandler}
          sx={{ mb: 3 }}
        >
          Join Room
        </Button>

        {/* Message Input */}
        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Enter Message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />

          <Button
            fullWidth
            type="submit"
            variant="contained"
            sx={{ mt: 2 }}
          >
            Send Message
          </Button>
        </form>
      </Paper>

      {/* Messages Section */}
      <Paper elevation={4} sx={{ p: 3, mt: 4 }}>
        <Typography variant="h6" gutterBottom>
          Messages
        </Typography>

        {messages.length === 0 ? (
          <Typography>No messages yet</Typography>
        ) : (
          messages.map((item, index) => (
            <Box
              key={index}
              sx={{
                p: 1,
                mt: 1,
                borderRadius: 2,
                backgroundColor:
                  item.id === socketId ? "#d1ffd6" : "#f1f1f1"
              }}
            >
              <Typography variant="body2">
                <strong>{item.id}</strong>
              </Typography>

              <Typography>{item.message}</Typography>

              <Typography variant="caption">
                {item.room
                  ? `Room: ${item.room}`
                  : "Global Chat"}
              </Typography>
            </Box>
          ))
        )}
      </Paper>
    </Container>
  );
};

export default App;