import "./App.css";

import { useState } from "react";

export default function App() {

  const API_URL = "http://localhost:8000";

  const [mensaje, setMensaje] = useState("");
  const [mensajes, setMensajes] = useState([]);
  const [cargando, setCargando] = useState(false);

  /*const generarRespuesta = (consulta) => {

      if (consulta.toLowerCase().includes("vacaciones")) {
          return "Para solicitar vacaciones, ingresá al módulo de ausencias de Workday.";
      }

      return "No dispongo de información para responder esa consulta.";
  }; */ 

  /*const enviarMensaje = () => {

      if (mensaje.trim() === "" || cargando) {
          return;
      }

      const nuevoMensaje = {
          rol: "usuario",
          contenido: mensaje
      };

      setMensajes((anteriores) => [
          ...anteriores,
          nuevoMensaje
      ]);

      setMensaje("");
      setCargando(true);

      setTimeout(() => {

          const respuestaAsistente = {
              rol: "asistente",
              contenido: generarRespuesta(nuevoMensaje.contenido)
          };

          setMensajes((anteriores) => [
              ...anteriores,
              respuestaAsistente
          ]);

          setCargando(false);

      }, 2000);
  };*/
  /*const enviarMensaje = async () => {

      if (mensaje.trim() === "" || cargando) {
          return;
      }

      const nuevoMensaje = {
          rol: "usuario",
          contenido: mensaje
      };

      setMensajes((anteriores) => [
          ...anteriores,
          nuevoMensaje
      ]);

      setMensaje("");
      setCargando(true);

      try {

          const response = await fetch(`${API_URL}/chat/stream`, {
          //const response = await fetch("http://localhost:8000/chat", {
              method: "POST",
              headers: {
                  "Content-Type": "application/json"
              },
              body: JSON.stringify({
                  mensaje: nuevoMensaje.contenido
              })
          });

          if (!response.ok) {
              throw new Error("Error en la petición");
          }

          const data = await response.json();

          const respuestaAsistente = {
              rol: "asistente",
              contenido: data.respuesta
          };

          setMensajes((anteriores) => [
              ...anteriores,
              respuestaAsistente
          ]);

      } catch (error) {

          console.error(error);

          setMensajes((anteriores) => [
              ...anteriores,
              {
                  rol: "asistente",
                  contenido: "No se pudo conectar con el servidor."
              }
          ]);

      } finally {

          setCargando(false);
      }
  };*/
    const enviarMensaje = async () => {

        if (mensaje.trim() === "" || cargando) {
            return;
        }

        const nuevoMensaje = {
            rol: "usuario",
            contenido: mensaje
        };

        setMensajes((anteriores) => [
            ...anteriores,
            nuevoMensaje
        ]);

        setMensaje("");
        setCargando(true);

        try {

            const response = await fetch(`${API_URL}/chat/stream`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    mensaje: nuevoMensaje.contenido
                })
            });

            if (!response.ok) {
                throw new Error("Error en la petición");
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();

            let buffer = "";
            let respuestaCompleta = "";

            setMensajes((anteriores) => [
                ...anteriores,
                {
                    rol: "asistente",
                    contenido: ""
                }
            ]);

            while (true) {

                const { done, value } = await reader.read();

                if (done) {
                    break;
                }

                buffer += decoder.decode(value, {
                    stream: true
                });

                const eventos = buffer.split("\n\n");

                buffer = eventos.pop();

                for (const evento of eventos) {

                    if (evento.startsWith("data: ")) {

                        const contenido = JSON.parse(evento.slice(6));

                        respuestaCompleta += contenido;

                        const textoActual = respuestaCompleta;

                        setMensajes((anteriores) =>
                            anteriores.map((item, index) =>
                                index === anteriores.length - 1
                                    ? {
                                        ...item,
                                        contenido: textoActual
                                    }
                                    : item
                            )
                        );
                    }
                }
            }

        } catch (error) {

            console.error(error);

            setMensajes((anteriores) => [
                ...anteriores,
                {
                    rol: "asistente",
                    contenido: "Ocurrió un error al recibir la respuesta."
                }
            ]);

        } finally {

            setCargando(false);
        }
    };    

    return (
        <div className="chat-container">

            <header className="chat-header">
                <h1>Workday Assistant</h1>
                <p>Asistente virtual de consultas</p>
            </header>

            <div className="chat-mensajes">

                {mensajes.map((item, index) => (
                    <div
                        key={index}
                        className={`mensaje ${item.rol}`}
                    >
                        <strong>
                            {item.rol === "usuario"
                                ? "Usuario"
                                : "Asistente"}
                        </strong>

                        <p>{item.contenido}</p>
                    </div>
                ))}

                {cargando && (
                    <p className="indicador-carga">
                        Procesando consulta...
                    </p>
                )}

            </div>

            <div className="chat-footer">

                <input
                    type="text"
                    placeholder="Escribí tu consulta..."
                    value={mensaje}
                    onChange={(e) => setMensaje(e.target.value)}
                />

                <button
                    onClick={enviarMensaje}
                    disabled={cargando || mensaje.trim() === ""}
                >
                    {cargando ? "Procesando..." : "Enviar"}
                </button>

            </div>

            <div className="chat-aviso">
                
            </div>

        </div>
    );
}