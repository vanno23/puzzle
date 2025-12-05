import { useState } from "react";
import "./Puzzle.css";

const correctOrder = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const DEFAULT_IMAGE_URL = "/images.jpeg";

export default function Puzzle() {
  const [pieces, setPieces] = useState(shuffle(correctOrder));
  const [completed, setCompleted] = useState(false);
  const [imageUrl, setImageUrl] = useState(DEFAULT_IMAGE_URL);
  const [isPreview, setIsPreview] = useState(false);

  function shuffle(arr) {
    return [...arr].sort(() => Math.random() - 0.5);
  }

  const handleShuffle = () => {
    setPieces(shuffle(correctOrder));
    setCompleted(false);
    setIsPreview(false);
  };

  const handlePreview = () => {
    setIsPreview((prev) => !prev);
  };

  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result);
        handleShuffle();
      };
      reader.readAsDataURL(file);
    }
  };

  function handleDragStart(e, index) {
    if (isPreview) return;
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("index", index);
  }

  function allowDrop(e) {
    if (isPreview) return;
    e.preventDefault();
  }

  function handleDrop(e, index) {
    if (isPreview) return;
    e.preventDefault();

    const from = Number(e.dataTransfer.getData("index"));
    if (from === index) return;

    const newPieces = [...pieces];

    [newPieces[from], newPieces[index]] = [newPieces[index], newPieces[from]];

    setPieces(newPieces);

    const isCorrect = newPieces.every((n, i) => n === correctOrder[i]);
    if (isCorrect) setCompleted(true);
  }

  const puzzleGridStyle = isPreview
    ? { backgroundImage: `url(${imageUrl})`, backgroundSize: "cover" }
    : {};

  return (
    <div className="puzzle-container">
      <h2 className="title">Puzzle Master</h2>

      <div className="controls">
        <div className="btns">
          <button onClick={handleShuffle}>Shuffle</button>
          <button onClick={handlePreview}>
            {isPreview ? "Show" : "Preview"}
          </button>
          <label htmlFor="upload-input" className="upload-button">
            Upload Image
          </label>
        </div>

        <input
          id="upload-input"
          type="file"
          accept="image/*"
          onChange={handleUpload}
          style={{ display: "none" }}
        />
      </div>

      {completed && <h3 className="finished">🎉 Puzzle Completed!</h3>}

      <div className="puzzle-grid" style={puzzleGridStyle}>
        {pieces.map((piece, index) => (
          <div
            key={index}
            className="piece"
            draggable={!isPreview}
            onDragStart={(e) => handleDragStart(e, index)}
            onDragOver={allowDrop}
            onDrop={(e) => handleDrop(e, index)}
            style={{
              backgroundImage: `url(${imageUrl})`,
              backgroundPosition: isPreview ? "0 0" : getPosition(piece),
              backgroundSize: isPreview ? "cover" : "300% 300%",
              opacity: isPreview ? 0 : 1,
            }}
          >
            <span className="drag-helper"></span>
          </div>
        ))}
      </div>
    </div>
  );
}

function getPosition(index) {
  const row = Math.floor(index / 3);
  const col = index % 3;
  return `${col * -100}% ${row * -100}%`;
}
