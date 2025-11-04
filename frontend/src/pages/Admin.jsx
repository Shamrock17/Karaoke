import { useState, useEffect } from "react";
import axios from "axios";
import { Music, Trash2, Check, User, LogOut, SkipForward, Play, Search, QrCode, FastForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { QRCodeSVG } from "qrcode.react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Admin = () => {
  const [adminName, setAdminName] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [queue, setQueue] = useState([]);
  const [completedSongs, setCompletedSongs] = useState([]);
  const [activeTab, setActiveTab] = useState("pending");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showQR, setShowQR] = useState(true);
  
  const clientUrl = `${window.location.origin}/client`;

  useEffect(() => {
    if (isLoggedIn) {
      fetchQueues();
      const interval = setInterval(fetchQueues, 3000);
      return () => clearInterval(interval);
    }
  }, [isLoggedIn]);

  const handleLogin = async () => {
    if (!adminName.trim()) {
      toast.error("Por favor ingresa tu nombre");
      return;
    }

    try {
      await axios.post(`${API}/admin/login`, { name: adminName });
      setIsLoggedIn(true);
      toast.success(`¡Bienvenido ${adminName}!`);
    } catch (error) {
      toast.error("Error al iniciar sesión");
    }
  };

  const fetchQueues = async () => {
    try {
      const [pendingRes, completedRes] = await Promise.all([
        axios.get(`${API}/songs`, { params: { status: "pending" } }),
        axios.get(`${API}/songs`, { params: { status: "completed" } })
      ]);
      setQueue(pendingRes.data);
      setCompletedSongs(completedRes.data);
    } catch (error) {
      console.error("Error fetching queues");
    }
  };

  const handleCompleteSong = async (songId) => {
    try {
      await axios.patch(`${API}/songs/${songId}/complete`);
      toast.success("Canción marcada como completada");
      fetchQueues();
    } catch (error) {
      toast.error("Error al completar canción");
    }
  };

  const handleNextSong = async () => {
    if (queue.length === 0) {
      toast.error("No hay canciones en la fila");
      return;
    }
    
    const currentSong = queue[0];
    try {
      await axios.patch(`${API}/songs/${currentSong.id}/complete`);
      toast.success("Siguiente canción");
      fetchQueues();
    } catch (error) {
      toast.error("Error al avanzar");
    }
  };

  const handleDeleteSong = async (songId) => {
    try {
      await axios.delete(`${API}/songs/${songId}`);
      toast.success("Canción eliminada");
      fetchQueues();
    } catch (error) {
      toast.error("Error al eliminar canción");
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setAdminName("");
    toast.info("Sesión cerrada");
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      toast.error("Escribe algo para buscar");
      return;
    }

    setIsSearching(true);
    try {
      const response = await axios.get(`${API}/youtube/search`, {
        params: { q: searchQuery }
      });
      setSearchResults(response.data);
      if (response.data.length === 0) {
        toast.info("No se encontraron resultados");
      }
    } catch (error) {
      toast.error("Error al buscar canciones");
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddSong = async (video) => {
    try {
      await axios.post(`${API}/songs`, {
        user_name: `${adminName} (Admin)`,
        video_id: video.video_id,
        video_title: video.title,
        thumbnail: video.thumbnail
      });
      toast.success("¡Canción añadida a la fila!");
      fetchQueues();
      setActiveTab("pending");
    } catch (error) {
      toast.error("Error al añadir canción");
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0f1419] via-[#1a1f28] to-[#0f1419] flex items-center justify-center px-4">
        <div className="glass-effect rounded-2xl p-8 sm:p-12 max-w-md w-full slide-in" data-testid="admin-login-card">
          <div className="text-center mb-8">
            <div className="w-28 h-28 rounded-full bg-gradient-to-br from-[#2d3b2f] to-[#1a1f28] p-3 mx-auto mb-4 flex items-center justify-center">
              <img 
                src="https://customer-assets.emergentagent.com/job_shamrock-karaoke/artifacts/vrf2n6zt_Shamrock.jpg" 
                alt="The Shamrock" 
                className="w-full h-full object-contain"
                data-testid="shamrock-logo-login"
              />
            </div>
            <h1 className="shamrock-title text-4xl mb-2">Admin Panel</h1>
            <p className="gold-text text-lg">The Shamrock Karaoke</p>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-emerald-400 mb-2 font-medium">
                Nombre del Administrador
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  data-testid="admin-name-input"
                  type="text"
                  placeholder="Tu nombre"
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleLogin()}
                  className="pl-12 bg-[#1a1f28] border-emerald-500/30 text-white h-12 text-lg"
                />
              </div>
            </div>

            <Button
              data-testid="admin-login-btn"
              onClick={handleLogin}
              className="w-full bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white py-6 text-lg font-semibold rounded-xl"
            >
              Iniciar Sesión
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f1419] via-[#1a1f28] to-[#0f1419]">
      {/* Floating QR Code */}
      {showQR && (
        <div 
          className="fixed top-24 right-6 z-[9999] rounded-xl p-4 shadow-2xl border-2 border-amber-400/60 bg-gradient-to-br from-[#2d3b2f]/95 to-[#1a1f28]/95 backdrop-blur-md"
          data-testid="floating-qr"
        >
          <button
            onClick={() => setShowQR(false)}
            className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full text-white text-xs hover:bg-red-600 flex items-center justify-center"
            data-testid="close-qr-btn"
          >
            ×
          </button>
          <div className="text-center">
            <QrCode className="w-6 h-6 text-amber-400 mx-auto mb-2" />
            <div className="bg-white p-3 rounded-lg mb-2 shadow-lg">
              <QRCodeSVG value={clientUrl} size={140} level="H" />
            </div>
            <p className="text-xs text-amber-300 font-semibold">Escanear para Unirse</p>
          </div>
        </div>
      )}

      {/* Show QR button when hidden */}
      {!showQR && (
        <button
          onClick={() => setShowQR(true)}
          className="fixed top-24 right-6 z-[9999] w-14 h-14 bg-gradient-to-br from-amber-600 to-amber-500 rounded-full shadow-xl hover:scale-110 transition-transform flex items-center justify-center border-2 border-amber-300/50"
          data-testid="show-qr-btn"
        >
          <QrCode className="w-7 h-7 text-white" />
        </button>
      )}

      {/* Header */}
      <div className="bg-[#0f1419]/80 backdrop-blur-md border-b border-emerald-500/20 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#2d3b2f] to-[#1a1f28] p-2 flex items-center justify-center">
                <img 
                  src="https://customer-assets.emergentagent.com/job_shamrock-karaoke/artifacts/vrf2n6zt_Shamrock.jpg" 
                  alt="The Shamrock" 
                  className="w-full h-full object-contain"
                  data-testid="shamrock-logo"
                />
              </div>
              <div>
                <h1 className="shamrock-title text-xl sm:text-2xl">Admin Panel</h1>
                <p className="text-xs text-amber-300">The Shamrock Karaoke</p>
              </div>
            </div>
            <div className="text-right flex items-center gap-4">
              <div>
                <p className="text-emerald-400 font-semibold">{adminName}</p>
                <p className="text-xs text-gray-400">Administrador</p>
              </div>
              <Button
                data-testid="admin-logout-btn"
                onClick={handleLogout}
                variant="outline"
                className="border-red-500/50 hover:bg-red-500/10 text-red-400"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Video Player Section */}
        {queue.length > 0 && (
          <div className="mb-8 slide-in">
            <Card className="glass-effect border-2 border-emerald-500/50 overflow-hidden" data-testid="video-player-section">
              <div className="bg-gradient-to-r from-emerald-600 to-emerald-500 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                      <Play className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-white font-bold text-lg">Reproduciendo Ahora</h2>
                      <p className="text-emerald-100 text-sm">{queue[0].user_name}</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Button
                      data-testid="skip-song-btn"
                      onClick={handleNextSong}
                      className="bg-amber-500/80 hover:bg-amber-500 text-white border-2 border-amber-300/50 px-6 py-2 font-bold"
                    >
                      <FastForward className="w-5 h-5 mr-2" />
                      SKIP
                    </Button>
                    <Button
                      data-testid="next-song-btn"
                      onClick={handleNextSong}
                      className="bg-white/20 hover:bg-white/30 text-white border-2 border-white/50 px-6 py-2"
                    >
                      <SkipForward className="w-5 h-5 mr-2" />
                      Siguiente
                    </Button>
                  </div>
                </div>
              </div>
              
              <div className="relative" style={{ paddingBottom: '56.25%' }}>
                <iframe
                  data-testid="youtube-player"
                  src={`https://www.youtube.com/embed/${queue[0].video_id}?autoplay=1&rel=0`}
                  title={queue[0].video_title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute top-0 left-0 w-full h-full"
                />
              </div>
              
              <div className="bg-[#1a1f28] p-4">
                <h3 className="text-white font-bold text-lg mb-1 line-clamp-2">
                  {queue[0].video_title}
                </h3>
                <div className="flex items-center justify-between">
                  <p className="text-emerald-400 font-medium">
                    Siguiente: {queue.length > 1 ? queue[1].user_name : "Sin más canciones"}
                  </p>
                  {queue.length > 1 && (
                    <p className="text-gray-400 text-sm">
                      {queue.length - 1} en fila
                    </p>
                  )}
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="glass-effect rounded-xl p-6 text-center" data-testid="pending-count">
            <p className="text-4xl font-bold text-emerald-400 mb-2">{queue.length}</p>
            <p className="text-gray-400">En Fila</p>
          </div>
          <div className="glass-gold rounded-xl p-6 text-center" data-testid="completed-count">
            <p className="text-4xl font-bold text-yellow-400 mb-2">{completedSongs.length}</p>
            <p className="text-gray-400">Completadas</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-8">
          <Button
            data-testid="pending-tab-btn"
            onClick={() => setActiveTab("pending")}
            className={`flex-1 py-6 text-lg font-semibold rounded-xl ${
              activeTab === "pending"
                ? "bg-gradient-to-r from-emerald-600 to-emerald-500 text-white"
                : "bg-[#1a1f28] text-gray-400 hover:text-emerald-400"
            }`}
          >
            Pendientes ({queue.length})
          </Button>
          <Button
            data-testid="search-tab-btn"
            onClick={() => setActiveTab("search")}
            className={`flex-1 py-6 text-lg font-semibold rounded-xl ${
              activeTab === "search"
                ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white"
                : "bg-[#1a1f28] text-gray-400 hover:text-blue-400"
            }`}
          >
            <Search className="w-5 h-5 mr-2" />
            Buscar
          </Button>
          <Button
            data-testid="completed-tab-btn"
            onClick={() => setActiveTab("completed")}
            className={`flex-1 py-6 text-lg font-semibold rounded-xl ${
              activeTab === "completed"
                ? "bg-gradient-to-r from-yellow-600 to-yellow-500 text-white"
                : "bg-[#1a1f28] text-gray-400 hover:text-yellow-400"
            }`}
          >
            Completadas ({completedSongs.length})
          </Button>
        </div>

        {/* Pending Queue */}
        {activeTab === "pending" && (
          <div className="space-y-4 slide-in" data-testid="pending-list">
            {queue.length === 0 ? (
              <div className="glass-effect rounded-xl p-12 text-center">
                <Music className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                <p className="text-gray-400 text-lg">No hay canciones pendientes</p>
              </div>
            ) : (
              queue.map((song, index) => (
                <Card
                  key={song.id}
                  className={`queue-card p-4 flex gap-4 items-center ${
                    index === 0
                      ? "glass-gold border-2 border-yellow-500"
                      : "glass-effect border border-emerald-500/20"
                  }`}
                  data-testid={`pending-song-${index}`}
                >
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center font-bold text-xl shrink-0 ${
                    index === 0
                      ? "bg-gradient-to-br from-yellow-500 to-yellow-600 text-white pulse-glow"
                      : "bg-[#1a1f28] text-emerald-400"
                  }`}>
                    {index + 1}
                  </div>
                  <img
                    src={song.thumbnail}
                    alt={song.video_title}
                    className="w-28 h-20 object-cover rounded-lg shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-semibold text-lg mb-1 line-clamp-2">
                      {song.video_title}
                    </h3>
                    <p className="text-emerald-400 font-medium">{song.user_name}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button
                      data-testid={`complete-song-btn-${index}`}
                      onClick={() => handleCompleteSong(song.id)}
                      className="bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 px-4 py-2"
                    >
                      <Check className="w-5 h-5" />
                    </Button>
                    <Button
                      data-testid={`delete-song-btn-${index}`}
                      onClick={() => handleDeleteSong(song.id)}
                      variant="outline"
                      className="border-red-500/50 hover:bg-red-500/10 text-red-400 px-4 py-2"
                    >
                      <Trash2 className="w-5 h-5" />
                    </Button>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

        {/* Search Section */}
        {activeTab === "search" && (
          <div className="space-y-6 slide-in" data-testid="search-section">
            {/* Search Input */}
            <div className="glass-effect rounded-xl p-6">
              <div className="flex gap-4">
                <div className="flex-1">
                  <Input
                    data-testid="search-input"
                    type="text"
                    placeholder="Buscar canciones en YouTube..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                    className="bg-[#1a1f28] border-emerald-500/30 text-white h-12 text-lg"
                  />
                </div>
                <Button
                  data-testid="search-btn"
                  onClick={handleSearch}
                  disabled={isSearching}
                  className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 px-8 py-3 h-12"
                >
                  {isSearching ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Search className="w-5 h-5" />
                  )}
                </Button>
              </div>
            </div>

            {/* Search Results */}
            <div className="space-y-4" data-testid="search-results">
              {searchResults.length === 0 && !isSearching ? (
                <div className="glass-effect rounded-xl p-12 text-center">
                  <Search className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                  <p className="text-gray-400 text-lg">Busca canciones para añadir a la fila</p>
                </div>
              ) : (
                searchResults.map((video, index) => (
                  <Card
                    key={video.video_id}
                    className="glass-effect p-4 flex gap-4 items-center border border-blue-500/20"
                    data-testid={`search-result-${index}`}
                  >
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="w-28 h-20 object-cover rounded-lg shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-semibold text-lg mb-1 line-clamp-2">
                        {video.title}
                      </h3>
                      <p className="text-blue-400 text-sm">{video.channel}</p>
                      <p className="text-gray-400 text-sm">{video.duration}</p>
                    </div>
                    <Button
                      data-testid={`add-song-btn-${index}`}
                      onClick={() => handleAddSong(video)}
                      className="bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 px-6 py-2 shrink-0"
                    >
                      Añadir
                    </Button>
                  </Card>
                ))
              )}
            </div>
          </div>
        )}

        {/* Completed Songs */}
        {activeTab === "completed" && (
          <div className="space-y-4 slide-in" data-testid="completed-list">
            {completedSongs.length === 0 ? (
              <div className="glass-effect rounded-xl p-12 text-center">
                <Check className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                <p className="text-gray-400 text-lg">No hay canciones completadas</p>
              </div>
            ) : (
              completedSongs.map((song, index) => (
                <Card
                  key={song.id}
                  className="glass-effect p-4 flex gap-4 items-center border border-gray-500/20 opacity-75"
                  data-testid={`completed-song-${index}`}
                >
                  <div className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center shrink-0">
                    <Check className="w-6 h-6 text-gray-400" />
                  </div>
                  <img
                    src={song.thumbnail}
                    alt={song.video_title}
                    className="w-24 h-16 object-cover rounded-lg shrink-0 grayscale"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-gray-400 font-semibold line-clamp-2">
                      {song.video_title}
                    </h3>
                    <p className="text-gray-500 text-sm">{song.user_name}</p>
                  </div>
                  <Button
                    data-testid={`delete-completed-btn-${index}`}
                    onClick={() => handleDeleteSong(song.id)}
                    variant="outline"
                    className="border-red-500/50 hover:bg-red-500/10 text-red-400 px-4 py-2 shrink-0"
                  >
                    <Trash2 className="w-5 h-5" />
                  </Button>
                </Card>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Admin;