import React, { useState, useRef, useCallback, useEffect } from 'react';
import CameraStream from './components/CameraStream';
import Card from './components/Card';
import DatilologiaProcessor from './components/DatilologiaProcessor';
import './App.css';

function App() {
  const [inputText, setInputText] = useState('');
  const [recognizedText, setRecognizedText] = useState('');
  const videoRef = useRef(null);
  const [isCameraOn, setIsCameraOn] = useState(false);
  const popupRef = useRef(null); // ✅ guarda referencia a la janela

  // --- Reconhecimento Datilologia ---
  const appendRecognizedChar = useCallback((char) => {
    setRecognizedText(prevText => prevText + char);
  }, []);

  const handleClearText = () => setRecognizedText('');

  const toggleCamera = () => {
    setIsCameraOn(prev => !prev);
    if (isCameraOn) setRecognizedText('');
  };

  // --- Abre a janela VLibras ---
const handleTranslate = () => {

  const largura = 650;
  const altura = 700;
  const esquerda = window.screen.width - largura - 20;
  const topo = (window.screen.height / 2) - (altura / 2);

  // 🔹 Abre o reusa si ya está abierta
  if (!popupRef.current || popupRef.current.closed) {
    popupRef.current = window.open(
      '/dsign/vlibras.html',
      'JanelaVLibras',
      `width=${largura},height=${altura},left=${esquerda},top=${topo},resizable=no,scrollbars=no`
    );

    // Envía texto después de cargar
    setTimeout(() => {
      popupRef.current?.postMessage({ type: 'VLIBRAS_TEXT', text: inputText }, '*');
    }, 800);
  } else {
    // Si ya está abierta, solo actualiza texto
    popupRef.current.postMessage({ type: 'VLIBRAS_TEXT', text: inputText }, '*');
  }
};

  


  // --- 🔁 Enviar texto en tiempo real a la janela ---
  useEffect(() => {
    if (popupRef.current && !popupRef.current.closed) {
      popupRef.current.postMessage({ type: 'VLIBRAS_TEXT', text: inputText }, '*');
    }
  }, [inputText]);

  return (
    <>
      <header>
        <h1 className="main-title">🌟 DSign Tradutor de LIBRAS 🌟</h1>
      </header>

      <div className="cards-container">
        {/* Card Esquerda */}
        <Card title="Surdo-Ouvinte (Datilologia para Texto)">
          <div className="camera-control-row">
            <button
              className={isCameraOn ? "camera-off-button" : "camera-on-button"}
              onClick={toggleCamera}
            >
              {isCameraOn ? '🔴 Desligar Câmera' : '🟢 Ligar Câmera'}
            </button>
          </div>

          <div className="video-placeholder">
            {isCameraOn ? (
              <CameraStream ref={videoRef} />
            ) : (
              <div className="camera-off-message">
                <p>Câmera Desligada. Pressione "Ligar Câmera" para começar a sinalizar.</p>
              </div>
            )}
          </div>

          {isCameraOn && (
            <DatilologiaProcessor
              videoStreamRef={videoRef}
              onTextRecognized={appendRecognizedChar}
            />
          )}

          <div className="action-row">
            <button
              className="clear-button"
              onClick={handleClearText}
              disabled={recognizedText.length === 0}
            >
              Limpar Texto
            </button>
          </div>

          <div className="result-area">
            <p className="result-text">{recognizedText || "Texto reconhecido aparecerá aqui..."}</p>
          </div>
        </Card>

        {/* Card Direita */}
        <Card title="Ouvinte-Surdo (Texto para LIBRAS)">
          <textarea
            className="input-textarea"
            id="textarea-vlibras"
            placeholder="Digite sua mensagem para tradução..."
            rows="5"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            data-vlibras
          ></textarea>

          <button className="translate-button" onClick={handleTranslate}>
            TRADUÇÃO
          </button>

          <div className="vlibras-placeholder">
            <p>O avatar VLibras aparecerá na janela de tradução.</p>
          </div>
        </Card>
      </div>
    </>
  );
}

export default App;
