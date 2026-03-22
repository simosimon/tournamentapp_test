import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { supabase, type Match } from '../lib/supabase';

interface MatchResultModalProps {
  match: Match | null;
  onClose: () => void;
}

export function MatchResultModal({ match, onClose }: MatchResultModalProps) {
  const [player1Score, setPlayer1Score] = useState(0);
  const [player2Score, setPlayer2Score] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (match) {
      setPlayer1Score(match.player1_score);
      setPlayer2Score(match.player2_score);
    }
  }, [match]);

  if (!match) return null;

  const handleSave = async () => {
    if (player1Score === 0 && player2Score === 0) {
      alert('スコアを入力してください');
      return;
    }

    if (player1Score === player2Score) {
      alert('引き分けはできません。勝者を決めてください');
      return;
    }

    setSaving(true);

    try {
      const winnerId = player1Score > player2Score ? match.player1_id : match.player2_id;

      const { error: updateError } = await supabase
        .from('matches')
        .update({
          player1_score: player1Score,
          player2_score: player2Score,
          winner_id: winnerId,
          updated_at: new Date().toISOString(),
        })
        .eq('id', match.id);

      if (updateError) throw updateError;

      await updateNextMatch(match, winnerId);

      onClose();
    } catch (error) {
      console.error('Error saving match result:', error);
      alert('結果の保存に失敗しました');
    } finally {
      setSaving(false);
    }
  };

  const updateNextMatch = async (currentMatch: Match, winnerId: string | null) => {
    if (!winnerId) return;

    const { data: allMatches } = await supabase
      .from('matches')
      .select('*')
      .eq('tournament_id', currentMatch.tournament_id)
      .order('round')
      .order('match_number');

    if (!allMatches) return;

    const nextRound = currentMatch.round + 1;
    const nextMatchNumber = Math.floor(currentMatch.match_number / 2);

    const nextMatch = allMatches.find(
      m => m.round === nextRound && m.match_number === nextMatchNumber
    );

    if (nextMatch) {
      const isPlayer1Slot = currentMatch.match_number % 2 === 0;

      await supabase
        .from('matches')
        .update({
          [isPlayer1Slot ? 'player1_id' : 'player2_id']: winnerId,
        })
        .eq('id', nextMatch.id);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="flex justify-between items-center p-6 border-b">
          <h3 className="text-xl font-bold text-gray-800">試合結果を入力</h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <span className="font-semibold text-gray-800 flex-1">
                {match.player1?.name}
              </span>
              <input
                type="number"
                min="0"
                value={player1Score}
                onChange={(e) => setPlayer1Score(Number(e.target.value))}
                className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-center text-lg font-bold focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="text-center text-gray-500 font-semibold">VS</div>

            <div className="flex items-center justify-between gap-4">
              <span className="font-semibold text-gray-800 flex-1">
                {match.player2?.name}
              </span>
              <input
                type="number"
                min="0"
                value={player2Score}
                onChange={(e) => setPlayer2Score(Number(e.target.value))}
                className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-center text-lg font-bold focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
            >
              キャンセル
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
            >
              {saving ? '保存中...' : '保存'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
