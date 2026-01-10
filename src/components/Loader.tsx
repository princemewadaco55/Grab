
export default function Loader() {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/50 backdrop-blur-sm transition-all duration-300">
            <div className="relative flex flex-col items-center gap-4">

                {/* The Atom Container */}
                <div className="relative w-16 h-16 flex items-center justify-center">

                    {/* Core */}
                    <div className="absolute w-4 h-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full shadow-[0_0_15px_rgba(37,99,235,0.6)] animate-pulse z-10"></div>

                    {/* Electron Rings */}
                    <div className="absolute inset-0 border-[3px] border-blue-500/30 rounded-full animate-[spin_1s_linear_infinite] border-t-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.2)]"></div>
                    <div className="absolute inset-0 border-[3px] border-purple-500/30 rounded-full animate-[spin_1.5s_linear_infinite_reverse] border-b-purple-500 rotate-45 scale-110"></div>
                    <div className="absolute inset-0 border-[3px] border-cyan-500/30 rounded-full animate-[spin_2s_linear_infinite] border-l-cyan-500 -rotate-45 scale-90"></div>
                </div>

                {/* Minimal Text */}
                <div className="text-[10px] font-black tracking-[0.3em] text-gray-800 uppercase animate-pulse">
                    Loading
                </div>
            </div>
        </div>
    );
}
