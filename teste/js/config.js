// Cópia do que será o novo grupo Domingo, só para as pessoas experimentarem.
export const GROUPS = {
    teste: {
        name: "Grupo Teste",
        adminEmail: "admin-teste@example.com",
        colUsers: "teste_users",
        colAccess: "teste_access",
        colVotes: "teste_votes",
        colConfig: "teste_config",
        categories: {
            nivel1: {
                name: "1 · Jogador dedicado", defaultPoints: 1, requiredCount: 3, colorClass: "blue",
                description: "Gosta de jogar, saca e devolve a bola com vontade e anima o time."
            },
            nivel2: {
                name: "2 · Jogador em crescimento", defaultPoints: 2, requiredCount: 3, colorClass: "green",
                description: "Mantém a bola no ar com os colegas, recebe bem o saque e evolui a cada jogo."
            },
            nivel3: {
                name: "3 · Jogador consistente", defaultPoints: 3, requiredCount: 3, colorClass: "yellow",
                description: "Passa e levanta com segurança, entende o rodízio e é presença confiável no time."
            },
            nivel4: {
                name: "4 · Jogador completo", defaultPoints: 4, requiredCount: 3, colorClass: "orange",
                description: "Ataca com firmeza, saca bem e se posiciona com naturalidade."
            },
            nivel5: {
                name: "5 · Jogador de destaque", defaultPoints: 5, requiredCount: 3, colorClass: "red",
                description: "Ataque forte, recepção firme e ótima leitura de jogo. Os colegas confiam nele nos pontos decisivos."
            },
            nivel6: {
                name: "6 · Jogador de elite", defaultPoints: 6, requiredCount: 3, colorClass: "purple",
                description: "Decide jogos, com ataque potente, bloqueio e saque agressivo, e ajuda a organizar o time."
            }
        },
        isPink: true,
        easyMode: true // votação com passo a passo e letras maiores
    }
};

export const groupKey = 'teste';
export const activeGroup = GROUPS[groupKey];
