import { useState, useEffect, useRef } from "react";
import socket from "../socket";

export default function VideoOverlay({ activeCallDetails, setActiveCallDetails }) {
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [incomingCall, setIncomingCall] = useState(null);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const pc = useRef(null);

  const servers = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };

  // 📡 WebRTC Signaling
  useEffect(() => {
    socket.on("incoming_call", ({ offer, from }) => setIncomingCall({ offer, from }));
    socket.on("call_accepted", ({ answer }) => pc.current?.setRemoteDescription(new RTCSessionDescription(answer)));
    socket.on("ice_candidate", ({ candidate }) => pc.current?.addIceCandidate(new RTCIceCandidate(candidate)));
    socket.on("call_ended", () => handleEndCallCleanup());
    return () => { 
        socket.off("incoming_call"); socket.off("call_accepted"); 
        socket.off("ice_candidate"); socket.off("call_ended"); 
    };
  }, []);

  const setupWebRTC = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    setLocalStream(stream);
    pc.current = new RTCPeerConnection(servers);
    pc.current.onicecandidate = (e) => e.candidate && socket.emit("ice_candidate", { candidate: e.candidate, to: activeCallDetails?.targetId || incomingCall?.from });
    pc.current.ontrack = (e) => setRemoteStream(e.streams[0]);
    stream.getTracks().forEach(track => pc.current.addTrack(track, stream));
    return stream;
  };

  const startCall = async (targetId) => {
    const stream = await setupWebRTC();
    const offer = await pc.current.createOffer();
    await pc.current.setLocalDescription(offer);
    socket.emit("call_user", { offer, to: targetId });
  };

  const answerCall = async () => {
    await setupWebRTC();
    await pc.current.setRemoteDescription(new RTCSessionDescription(incomingCall.offer));
    const answer = await pc.current.createAnswer();
    await pc.current.setLocalDescription(answer);
    socket.emit("answer_call", { answer, to: incomingCall.from });
    setActiveCallDetails({ targetId: incomingCall.from, isInitiator: false });
    setIncomingCall(null);
  };

  const handleEndCallCleanup = () => {
    if (pc.current) { pc.current.close(); pc.current = null; }
    if (localStream) { localStream.getTracks().forEach(t => t.stop()); setLocalStream(null); }
    setRemoteStream(null); setActiveCallDetails(null); setIncomingCall(null);
  };

  const endCall = () => {
    const target = activeCallDetails?.targetId || incomingCall?.from;
    if (target) socket.emit("end_call", { to: target });
    handleEndCallCleanup();
  };

  const toggleMic = () => {
    if (localStream) {
      const track = localStream.getAudioTracks()[0];
      track.enabled = !track.enabled;
      setIsMicOn(track.enabled);
    }
  };

  const toggleVideo = () => {
    if (localStream) {
      const track = localStream.getVideoTracks()[0];
      track.enabled = !track.enabled;
      setIsVideoOn(track.enabled);
    }
  };

  useEffect(() => {
    if (activeCallDetails?.isInitiator && !localStream) startCall(activeCallDetails.targetId);
  }, [activeCallDetails]);

  useEffect(() => { if (localVideoRef.current && localStream) localVideoRef.current.srcObject = localStream; }, [localStream, activeCallDetails]);
  useEffect(() => { if (remoteVideoRef.current && remoteStream) remoteVideoRef.current.srcObject = remoteStream; }, [remoteStream, activeCallDetails]);

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 99999, pointerEvents: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '40px' }}>
      
      {/* TOP VIDEOS */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '20px' }}>
        {activeCallDetails && (
          <>
            <div style={{ pointerEvents: 'auto', width: '320px', height: '180px', backgroundColor: '#111214', borderRadius: '12px', border: '2px solid rgba(168,85,247,0.4)', overflow: 'hidden', position: 'relative' }}>
              <video ref={remoteVideoRef} autoPlay playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', bottom: '8px', left: '8px', background: 'rgba(0,0,0,0.5)', padding: '2px 8px', borderRadius: '4px', fontSize: '10px', color: 'white' }}>Colleague</div>
            </div>
            <div style={{ pointerEvents: 'auto', width: '320px', height: '180px', backgroundColor: '#111214', borderRadius: '12px', border: '2px solid rgba(255,255,255,0.1)', overflow: 'hidden', position: 'relative' }}>
              <video ref={localVideoRef} autoPlay playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }} />
              <div style={{ position: 'absolute', bottom: '8px', left: '8px', background: 'rgba(0,0,0,0.5)', padding: '2px 8px', borderRadius: '4px', fontSize: '10px', color: 'white' }}>You</div>
            </div>
          </>
        )}
      </div>

      {/* INCOMING MODAL */}
      {incomingCall && !activeCallDetails && (
        <div style={{ pointerEvents: 'auto', alignSelf: 'center', background: '#1e1f22', padding: '25px', borderRadius: '20px', border: '1px solid purple', display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
          <p style={{ color: 'white', fontWeight: 'bold', marginBottom: '15px' }}>Incoming Call...</p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={answerCall} style={{ background: '#248046', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer' }}>Accept</button>
            <button onClick={() => setIncomingCall(null)} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer' }}>Ignore</button>
          </div>
        </div>
      )}

      {/* DISCORD NAVBAR */}
      {activeCallDetails && (
        <div style={{ display: 'flex', justifyContent: 'center', paddingBottom: '20px' }}>
          <div style={{ pointerEvents: 'auto', display: 'flex', alignItems: 'center', gap: '25px', background: '#111214', padding: '12px 30px', borderRadius: '50px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 10px 20px rgba(0,0,0,0.4)' }}>
            <button onClick={toggleMic} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer' }}>{isMicOn ? '🎙️' : '🔇'}</button>
            <button onClick={toggleVideo} style={{ background: 'none', border: 'none', fontSize: '22px', cursor: 'pointer' }}>{isVideoOn ? '📹' : '📵'}</button>
            <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.2)' }} />
            <button onClick={endCall} style={{ background: '#f23f42', color: 'white', border: 'none', padding: '8px 20px', borderRadius: '20px', fontWeight: 'bold', cursor: 'pointer' }}>Leave</button>
          </div>
        </div>
      )}
    </div>
  );
}