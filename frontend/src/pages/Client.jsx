import { useState, useEffect } from "react";
import axios from "axios";
import { Music, Search, User, Clock, Mic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Client = () => {
  const [userName, setUserName] = useState("");
  const [isRegistered, setIsRegistered] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [queue, setQueue] = useState([]);
  const [activeTab, setActiveTab] = useState("search");

  useEffect(() => {
    if (isRegistered) {
      fetchQueue();
      const interval = setInterval(fetchQueue, 5000);
      return () => clearInterval(interval);
    }
  }, [isRegistered]);

  const handleRegister = async () => {
    if (!userName.trim()) {
      toast.error("Por favor ingresa tu nombre");
      return;
    }

    try {
      await axios.post(`${API}/users`, { name: userName });
      setIsRegistered(true);
      toast.success(`¡Bienvenido ${userName}!`);
    } catch (error) {
      toast.error("Error al registrarse");
    }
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
        user_name: userName,
        video_id: video.video_id,
        video_title: video.title,
        thumbnail: video.thumbnail
      });
      toast.success("¡Canción añadida a la fila!");
      fetchQueue();
      setActiveTab("queue");
    } catch (error) {
      toast.error("Error al añadir canción");
    }
  };

  const fetchQueue = async () => {
    try {
      const response = await axios.get(`${API}/songs`, {
        params: { status: "pending" }
      });
      setQueue(response.data);
    } catch (error) {
      console.error("Error fetching queue");
    }
  };

  const getUserPosition = () => {
    const index = queue.findIndex(song => song.user_name === userName);
    return index !== -1 ? index + 1 : null;
  };

  if (!isRegistered) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#1c1917] via-[#292524] to-[#1c1917] flex items-center justify-center px-4">
        <div className="glass-effect rounded-2xl p-8 sm:p-12 max-w-md w-full slide-in" data-testid="registration-card">
          <div className="text-center mb-8">
            <div className="w-28 h-28 rounded-full bg-gradient-to-br from-[#2d3b2f] to-[#1a1f28] p-3 mx-auto mb-4 flex items-center justify-center">
              <img 
                src="https://customer-assets.emergentagent.com/job_shamrock-karaoke/artifacts/vrf2n6zt_Shamrock.jpg" 
                alt="The Shamrock" 
                className="w-full h-full object-contain"
                data-testid="shamrock-logo-client"
              />
            </div>
            <h1 className="shamrock-title text-4xl mb-2">The Shamrock</h1>
            <p className="text-gray-300 text-lg">¡Regístrate para cantar!</p>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-emerald-400 mb-2 font-medium">
                Tu Nombre
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  data-testid="register-name-input"
                  type="text"
                  placeholder="Ingresa tu nombre"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleRegister()}
                  className="pl-12 bg-[#1a1f28] border-emerald-500/30 text-white placeholder:text-gray-500 h-12 text-lg focus:border-emerald-400"
                />
              </div>
            </div>

            <Button
              data-testid="register-submit-btn"
              onClick={handleRegister}
              className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white py-6 text-lg font-semibold rounded-xl"
            >
              Comenzar
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1c1917] via-[#292524] to-[#1c1917]">
      {/* Header */}
      <div className="bg-[#1c1917]/80 backdrop-blur-md border-b border-amber-500/20 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#2d3b2f] to-[#1a1f28] p-1.5 flex items-center justify-center">
                <img 
                  src="https://customer-assets.emergentagent.com/job_shamrock-karaoke/artifacts/vrf2n6zt_Shamrock.jpg" 
                  alt="The Shamrock" 
                  className="w-full h-full object-contain"
                  data-testid="shamrock-logo-header"
                />
              </div>
              <h1 className="shamrock-title text-2xl sm:text-3xl">The Shamrock</h1>
            </div>
            <div className="text-right">
              <p className="text-emerald-400 font-semibold">{userName}</p>
              {getUserPosition() && (
                <p className="text-sm text-gray-400" data-testid="user-position">
                  Posición: #{getUserPosition()}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Tabs */}
        <div className="flex gap-4 mb-8">
          <Button
            data-testid="search-tab-btn"
            onClick={() => setActiveTab("search")}
            className={`flex-1 py-6 text-lg font-semibold rounded-xl ${
              activeTab === "search"
                ? "bg-gradient-to-r from-amber-600 to-amber-500 text-white"
                : "bg-[#292524] text-gray-400 hover:text-amber-400"
            }`}
          >
            <Search className="w-5 h-5 mr-2" />
            Buscar
          </Button>
          <Button
            data-testid="queue-tab-btn"
            onClick={() => setActiveTab("queue")}
            className={`flex-1 py-6 text-lg font-semibold rounded-xl ${
              activeTab === "queue"
                ? "bg-gradient-to-r from-emerald-600 to-emerald-500 text-white"
                : "bg-[#292524] text-gray-400 hover:text-emerald-400"
            }`}
          >
            <Clock className="w-5 h-5 mr-2" />
            Fila ({queue.length})
          </Button>
        </div>

        {/* Search Tab */}
        {activeTab === "search" && (
          <div className="space-y-6 slide-in">
            <div className="glass-effect rounded-xl p-6">
              <div className="flex gap-3">
                <Input
                  data-testid="search-input"
                  placeholder="Busca tu canción de karaoke..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                  className="flex-1 bg-[#292524] border-amber-500/30 text-white h-12 text-base"
                />
                <Button
                  data-testid="search-btn"
                  onClick={handleSearch}
                  disabled={isSearching}
                  className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 px-8"
                >
                  <Search className="w-5 h-5" />
                </Button>
              </div>
            </div>

            <div className="space-y-4" data-testid="search-results">
              {searchResults.map((video, index) => (
                <Card
                  key={index}
                  className="glass-effect hover-lift p-4 flex gap-4 items-center border-emerald-500/20"
                  data-testid={`search-result-${index}`}
                >
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-32 h-20 object-cover rounded-lg"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-semibold mb-1 line-clamp-2">
                      {video.title}
                    </h3>
                    <p className="text-sm text-gray-400">{video.channel}</p>
                  </div>
                  <Button
                    data-testid={`add-song-btn-${index}`}
                    onClick={() => handleAddSong(video)}
                    className="bg-gradient-to-r from-yellow-600 to-yellow-500 hover:from-yellow-500 hover:to-yellow-400 px-6 shrink-0"
                  >
                    Añadir
                  </Button>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Queue Tab */}
        {activeTab === "queue" && (
          <div className="space-y-4 slide-in" data-testid="queue-list">
            {queue.length === 0 ? (
              <div className="glass-effect rounded-xl p-12 text-center">
                <Mic className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                <p className="text-gray-400 text-lg">La fila está vacía</p>
              </div>
            ) : (
              queue.map((song, index) => (
                <Card
                  key={song.id}
                  className={`queue-card p-4 flex gap-4 items-center border-l-4 ${
                    song.user_name === userName
                      ? "glass-gold border-yellow-500"
                      : "glass-effect border-emerald-500/30"
                  }`}
                  data-testid={`queue-item-${index}`}
                >
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl ${
                    index === 0
                      ? "bg-gradient-to-br from-yellow-500 to-yellow-600 text-white"
                      : "bg-[#1a1f28] text-emerald-400"
                  }`}>
                    {index + 1}
                  </div>
                  <img
                    src={song.thumbnail}
                    alt={song.video_title}
                    className="w-24 h-16 object-cover rounded-lg"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-semibold line-clamp-1">
                      {song.video_title}
                    </h3>
                    <p className={`text-sm font-medium ${
                      song.user_name === userName ? "text-yellow-400" : "text-gray-400"
                    }`}>
                      {song.user_name}
                    </p>
                  </div>
                  {index === 0 && (
                    <div className="px-4 py-2 bg-gradient-to-r from-yellow-600 to-yellow-500 rounded-full">
                      <p className="text-white font-bold text-sm">AHORA</p>
                    </div>
                  )}
                </Card>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Client;