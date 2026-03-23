// Socket.io integration is not yet implemented.
// This stub prevents import crashes until real-time chat is built.
export const useSocket = () => {
  return { socket: null, connected: false };
};

export default useSocket;
