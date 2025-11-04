import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Music, Smartphone, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();
  const clientUrl = `${window.location.origin}/client`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1c1917] via-[#292524] to-[#1c1917] relative overflow-hidden">
      {/* Celtic pattern overlay */}
      <div className="absolute inset-0 opacity-5">
        <div className="celtic-border h-full w-full"></div>
      </div>

      {/* Decorative elements */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl"></div>

      <div className="relative z-10 container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-16 slide-in">
          <div className="flex justify-center items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#2d3b2f] to-[#1a1f28] p-2 flex items-center justify-center">
              <img 
                src="https://customer-assets.emergentagent.com/job_shamrock-karaoke/artifacts/vrf2n6zt_Shamrock.jpg" 
                alt="The Shamrock" 
                className="w-full h-full object-contain"
                data-testid="shamrock-logo-home"
              />
            </div>
            <h1 className="shamrock-title text-5xl sm:text-6xl lg:text-7xl">
              The Shamrock
            </h1>
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#2d3b2f] to-[#1a1f28] p-2 flex items-center justify-center">
              <img 
                src="https://customer-assets.emergentagent.com/job_shamrock-karaoke/artifacts/vrf2n6zt_Shamrock.jpg" 
                alt="The Shamrock" 
                className="w-full h-full object-contain"
              />
            </div>
          </div>
          <p className="gold-text text-xl sm:text-2xl font-medium">
            Karaoke Queue Management
          </p>
          <div className="mt-4 h-1 w-32 mx-auto bg-gradient-to-r from-transparent via-amber-500 to-transparent"></div>
        </div>

        {/* Main content */}
        <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
          {/* QR Code section */}
          <div className="glass-effect rounded-2xl p-8 sm:p-12 hover-lift" data-testid="qr-section">
            <div className="text-center">
              <Smartphone className="w-16 h-16 text-emerald-400 mx-auto mb-6" />
              <h2 className="text-3xl font-bold text-emerald-400 mb-4">
                Escanea para Unirte
              </h2>
              <p className="text-gray-300 mb-8 text-lg">
                Escanea el código QR con tu móvil para añadir tus canciones favoritas
              </p>
              
              <div className="bg-white p-6 rounded-xl inline-block pulse-glow" data-testid="qr-code">
                <QRCodeSVG value={clientUrl} size={220} level="H" />
              </div>

              <div className="mt-8">
                <Button
                  onClick={() => navigate("/client")}
                  className="bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white px-8 py-6 text-lg font-semibold rounded-full shadow-lg"
                  data-testid="go-client-btn"
                >
                  Ir a Vista Cliente
                </Button>
              </div>
            </div>
          </div>

          {/* Features section */}
          <div className="space-y-6">
            <div className="glass-gold rounded-xl p-6 hover-lift" data-testid="feature-search">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center flex-shrink-0">
                  <Music className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-emerald-400 mb-2">
                    Busca en YouTube
                  </h3>
                  <p className="text-gray-300">
                    Busca cualquier canción de karaoke directamente desde YouTube
                  </p>
                </div>
              </div>
            </div>

            <div className="glass-gold rounded-xl p-6 hover-lift" data-testid="feature-queue">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-500 to-yellow-600 flex items-center justify-center flex-shrink-0">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-yellow-400 mb-2">
                    Visualiza la Fila
                  </h3>
                  <p className="text-gray-300">
                    Ve tu posición en tiempo real y cuándo te toca cantar
                  </p>
                </div>
              </div>
            </div>

            <div className="glass-effect rounded-xl p-6 hover-lift" data-testid="feature-register">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-600 to-teal-600 flex items-center justify-center flex-shrink-0">
                  <Smartphone className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-teal-400 mb-2">
                    Registro Rápido
                  </h3>
                  <p className="text-gray-300">
                    Solo necesitas tu nombre para empezar a cantar
                  </p>
                </div>
              </div>
            </div>

            {/* Admin button */}
            <div className="mt-8 pt-8 border-t border-emerald-500/20">
              <Button
                onClick={() => navigate("/admin")}
                variant="outline"
                className="w-full border-2 border-emerald-500/50 hover:border-emerald-400 hover:bg-emerald-500/10 text-emerald-400 py-6 text-lg font-semibold rounded-xl"
                data-testid="admin-access-btn"
              >
                Acceso Administrador
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-0 left-0 right-0 celtic-border h-8"></div>
    </div>
  );
};

export default Home;