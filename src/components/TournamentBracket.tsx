import { useEffect, useState } from 'react';
import { Trophy, CreditCard as Edit2 } from 'lucide-react';
import { supabase, type Match, type Participant } from '../lib/supabase';

interface TournamentBracketProps {
  tournamentId: string;
  onEditMatch: (match: Match) => void;
}

export function TournamentBracket({ tournamentId, onEditMatch }: TournamentBracketProps) {
  const [matches, setMatches] = useState<Match[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTournamentData();

    const matchesSubscription = supabase
      .channel('matches_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'matches', filter: `tournament_id=eq.${tournamentId}` },
        () => {
          loadTournamentData();
        }
      )
      .subscribe();

    return () => {
      matchesSubscription.unsubscribe();
    };
  }, [tournamentId]);

  const loadTournamentData = async () => {
    const { data: matchesData } = await supabase
      .from('matches')
      .select('*')
      .eq('tournament_id', tournamentId)
      .order('round')
      .order('match_number');

    const { data: participantsData } = await supabase
      .from('participants')
      .select('*')
      .eq('tournament_id', tournamentId);

    if (matchesData && participantsData) {
      const matchesWithPlayers = matchesData.map(match => ({
        ...match,
        player1: participantsData.find(p => p.id === match.player1_id),
        player2: participantsData.find(p => p.id === match.player2_id),
        winner: participantsData.find(p => p.id === match.winner_id),
      }));

      setMatches(matchesWithPlayers);
      setParticipants(participantsData);
    }

    setLoading(false);
  };

  if (loading) {
    return <div className="text-center py-8">読み込み中...</div>;
  }

  const maxRound = Math.max(...matches.map(m => m.round), 0);
  const rounds: Match[][] = [];

  for (let round = 1; round <= maxRound; round++) {
    rounds.push(matches.filter(m => m.round === round));
  }

  const getRoundName = (round: number) => {
    const matchesInRound = matches.filter(m => m.round === round).length;
    if (matchesInRound === 1) return '決勝';
    if (matchesInRound === 2) return '準決勝';
    if (matchesInRound === 4) return '準々決勝';
    return `${round}回戦`;
  };

  return (
    <div className="overflow-x-auto pb-8">
      <div className="inline-flex gap-8 min-w-full px-4">
        {rounds.map((roundMatches, roundIndex) => (
          <div key={roundIndex} className="flex flex-col gap-4 min-w-[280px]">
            <div className="text-center">
              <h3 className="text-lg font-bold text-gray-700 mb-4">
                {getRoundName(roundIndex + 1)}
              </h3>
            </div>
            <div className="flex flex-col justify-around h-full gap-4">
              {roundMatches.map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  onEdit={onEditMatch}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface MatchCardProps {
  match: Match;
  onEdit: (match: Match) => void;
}

function MatchCard({ match, onEdit }: MatchCardProps) {
  const hasWinner = !!match.winner_id;
  const canEdit = match.player1_id && match.player2_id;

  return (
    <div className="bg-white rounded-lg shadow-md border-2 border-gray-200 overflow-hidden">
      <div className="relative">
        {canEdit && (
          <button
            onClick={() => onEdit(match)}
            className="absolute top-2 right-2 p-1.5 bg-blue-500 text-white rounded hover:bg-blue-600 transition z-10"
          >
            <Edit2 size={16} />
          </button>
        )}

        <div
          className={`p-4 border-b-2 ${
            hasWinner && match.winner_id === match.player1_id
              ? 'bg-green-50 border-green-500'
              : 'border-gray-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-semibold text-gray-800 flex-1">
              {match.player1?.name || 'TBD'}
            </span>
            {match.player1_id && (
              <span className="text-lg font-bold text-gray-700 ml-2">
                {match.player1_score}
              </span>
            )}
            {hasWinner && match.winner_id === match.player1_id && (
              <Trophy size={18} className="text-yellow-500 ml-2" />
            )}
          </div>
        </div>

        <div
          className={`p-4 ${
            hasWinner && match.winner_id === match.player2_id
              ? 'bg-green-50'
              : ''
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-semibold text-gray-800 flex-1">
              {match.player2?.name || 'TBD'}
            </span>
            {match.player2_id && (
              <span className="text-lg font-bold text-gray-700 ml-2">
                {match.player2_score}
              </span>
            )}
            {hasWinner && match.winner_id === match.player2_id && (
              <Trophy size={18} className="text-yellow-500 ml-2" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
