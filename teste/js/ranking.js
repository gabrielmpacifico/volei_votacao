// Soma os pontos de cada participante e define a categoria pela posição.
// users e votes: listas de { id, ...dados }. O id do voto é o id de quem votou.
export function computeRanking(users, votes, points, categories) {
    const userIds = new Set(users.map(u => u.id));
    // Votos de quem já foi removido do grupo não contam
    const validVotes = votes.filter(v => userIds.has(v.id));

    const scores = new Map(users.map(u => [u.name, 0]));
    validVotes.forEach(({ votes: byCategory }) => {
        Object.keys(categories).forEach(k => {
            (byCategory[k] || []).forEach(name => {
                if (scores.has(name)) scores.set(name, scores.get(name) + points[k]);
            });
        });
    });

    // Faixas da maior pontuação para a menor (ex: Vermelho -> Amarelo -> Azul)
    const ranges = Object.keys(categories).sort((a, b) => points[b] - points[a]);
    const categoryAt = (index) => {
        let limit = 0;
        for (const k of ranges) {
            limit += categories[k].requiredCount;
            if (index < limit) return k;
        }
        return null;
    };

    const ranking = [...scores]
        .map(([name, score]) => ({ name, score }))
        .sort((a, b) => b.score - a.score)
        .map((p, index) => ({ ...p, category: categoryAt(index) }));

    return { ranking, voteCount: validVotes.length };
}
