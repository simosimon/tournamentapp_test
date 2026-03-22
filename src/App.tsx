import { useState, useEffect } from 'react';
import { Trophy, ArrowLeft } from 'lucide-react';
import { TournamentSetup } from './components/TournamentSetup';
import { TournamentBracket } from './components/TournamentBracket';
import { MatchResultModal } from './components/MatchResultModal';
import { supabase, type Match, type Tournament } from './lib/supabase';

function App() {
  const [currentTournamentId, setCurrentTournamentId] = useState<string | null>(null);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [currentTournament, setCurrentTournament] = useState<Tournament | null>(null);

  useEffect(() => {
    loadTournaments();
  }, []);

  useEffect(() => {
    if (currentTournamentId) {
      loadCurrentTournament();
    }
  }, [currentTournamentId]);

  const loadTournaments = async () => {
    const { data } = await supabase
      .from('tournaments')
      .select('*')
      .order('created_at', { ascending: false });

    if (data) {
      setTournaments(data);
    }
  };

  const loadCurrentTournament = async () => {
    if (!currentTournamentId) return;

    const { data } = await supabase
      .from('tournaments')
      .select('*')
      .eq('id', currentTournamentId)
      .single();

    if (data) {
      setCurrentTournament(data);
    }
  };

  const handleTournamentCreated = (tournamentId: string) => {
    setCurrentTournamentId(tournamentId);
    loadTournaments();
  };

  const handleBackToSetup = () => {
    setCurrentTournamentId(null);
    setCurrentTournament(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Trophy className="text-blue-600" size={32} />
              <h1 className="text-3xl font-bold text-gray-800">卓球トーナメント</h1>
            </div>
            {currentTournamentId && (
              <button
                onClick={handleBackToSetup}
                className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
              >
                <ArrowLeft size={20} />
                戻る
              </button>
            )}
          </div>
          {currentTournament && (
            <p className="mt-2 text-gray-600 font-semibold">{currentTournament.name}</p>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {!currentTournamentId ? (
          <div className="space-y-8">
            <TournamentSetup onTournamentCreated={handleTournamentCreated} />

            {tournaments.length > 0 && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h2 className="text-2xl font-bold mb-4 text-gray-800">過去のトーナメント</h2>
                <div className="space-y-2">
                  {tournaments.map((tournament) => (
                    <button
                      key={tournament.id}
                      onClick={() => setCurrentTournamentId(tournament.id)}
                      className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition"
                    >
                      <div className="font-semibold text-gray-800">{tournament.name}</div>
                      <div className="text-sm text-gray-600">
                        {new Date(tournament.created_at).toLocaleDateString('ja-JP')}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <TournamentBracket
              tournamentId={currentTournamentId}
              onEditMatch={setSelectedMatch}
            />
          </div>
        )}
      </main>

      {selectedMatch && (
        <MatchResultModal
          match={selectedMatch}
          onClose={() => setSelectedMatch(null)}
        />
      )}
    </div>
  );
}

export default App;
