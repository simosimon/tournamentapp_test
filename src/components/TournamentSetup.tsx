import { useState } from 'react';
import { Plus, Trash2, Play } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface TournamentSetupProps {
  onTournamentCreated: (tournamentId: string) => void;
}

export function TournamentSetup({ onTournamentCreated }: TournamentSetupProps) {
  const [tournamentName, setTournamentName] = useState('');
  const [participants, setParticipants] = useState<string[]>(['', '']);
  const [isCreating, setIsCreating] = useState(false);

  const addParticipant = () => {
    setParticipants([...participants, '']);
  };

  const removeParticipant = (index: number) => {
    if (participants.length > 2) {
      setParticipants(participants.filter((_, i) => i !== index));
    }
  };

  const updateParticipant = (index: number, value: string) => {
    const newParticipants = [...participants];
    newParticipants[index] = value;
    setParticipants(newParticipants);
  };

  const createTournament = async () => {
    if (!tournamentName.trim()) {
      alert('トーナメント名を入力してください');
      return;
    }

    const validParticipants = participants.filter(p => p.trim());
    if (validParticipants.length < 2) {
      alert('最低2人の参加者が必要です');
      return;
    }

    if (validParticipants.length > 32) {
      alert('最大32人まで参加可能です');
      return;
    }

    setIsCreating(true);

    try {
      const { data: tournament, error: tournamentError } = await supabase
        .from('tournaments')
        .insert({ name: tournamentName, status: 'setup' })
        .select()
        .single();

      if (tournamentError) throw tournamentError;

      const participantInserts = validParticipants.map((name, index) => ({
        tournament_id: tournament.id,
        name: name.trim(),
        seed_number: index + 1,
      }));

      const { error: participantsError } = await supabase
        .from('participants')
        .insert(participantInserts);

      if (participantsError) throw participantsError;

      await generateMatches(tournament.id, validParticipants.length);

      onTournamentCreated(tournament.id);
    } catch (error) {
      console.error('Error creating tournament:', error);
      alert('トーナメントの作成に失敗しました');
    } finally {
      setIsCreating(false);
    }
  };

  const generateMatches = async (tournamentId: string, participantCount: number) => {
    const { data: participants } = await supabase
      .from('participants')
      .select('*')
      .eq('tournament_id', tournamentId)
      .order('seed_number');

    if (!participants) return;

    const bracketSize = Math.pow(2, Math.ceil(Math.log2(participantCount)));
    const firstRoundMatches = bracketSize / 2;
    const totalRounds = Math.log2(bracketSize);

    const matches = [];
    let participantIndex = 0;

    for (let round = 1; round <= totalRounds; round++) {
      const matchesInRound = Math.pow(2, totalRounds - round);

      for (let matchNum = 0; matchNum < matchesInRound; matchNum++) {
        if (round === 1) {
          const player1 = participants[participantIndex];
          const player2 = participants[participantIndex + 1];

          matches.push({
            tournament_id: tournamentId,
            round,
            match_number: matchNum,
            player1_id: player1?.id || null,
            player2_id: player2?.id || null,
          });

          participantIndex += 2;
        } else {
          matches.push({
            tournament_id: tournamentId,
            round,
            match_number: matchNum,
            player1_id: null,
            player2_id: null,
          });
        }
      }
    }

    await supabase.from('matches').insert(matches);
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-3xl font-bold mb-6 text-gray-800">トーナメント作成</h2>

      <div className="mb-6">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          トーナメント名
        </label>
        <input
          type="text"
          value={tournamentName}
          onChange={(e) => setTournamentName(e.target.value)}
          placeholder="例: 春季卓球大会"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div className="mb-6">
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          参加者 ({participants.filter(p => p.trim()).length}人)
        </label>
        <div className="space-y-2">
          {participants.map((participant, index) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                value={participant}
                onChange={(e) => updateParticipant(index, e.target.value)}
                placeholder={`参加者 ${index + 1}`}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {participants.length > 2 && (
                <button
                  onClick={() => removeParticipant(index)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                >
                  <Trash2 size={20} />
                </button>
              )}
            </div>
          ))}
        </div>

        <button
          onClick={addParticipant}
          className="mt-3 flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
        >
          <Plus size={20} />
          参加者を追加
        </button>
      </div>

      <button
        onClick={createTournament}
        disabled={isCreating}
        className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
      >
        <Play size={20} />
        {isCreating ? '作成中...' : 'トーナメント開始'}
      </button>
    </div>
  );
}
