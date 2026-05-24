using Microsoft.AspNetCore.SignalR;

namespace CommanderHub.Hubs;

public class TorneioHub : Hub
{
    public async Task EntrarTorneio(string torneioId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, $"torneio-{torneioId}");
    }

    public async Task SairTorneio(string torneioId)
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"torneio-{torneioId}");
    }

    public static async Task NotificarAtualizacao(IHubContext<TorneioHub> hub, string torneioId, string evento, object dados)
    {
        await hub.Clients.Group($"torneio-{torneioId}").SendAsync(evento, dados);
    }
}
