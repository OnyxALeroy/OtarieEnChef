import 'dotenv/config';
import { Client, Events, GatewayIntentBits, SlashCommandBuilder } from 'discord.js';

const { DISCORD_TOKEN, GUILD_ID } = process.env;

if (!DISCORD_TOKEN) {
  console.error('❌ DISCORD_TOKEN manquant : copiez .env.example en .env et remplissez-le.');
  process.exit(1);
}
if (!GUILD_ID) {
  console.error('❌ GUILD_ID manquant : activez le mode développeur dans Discord,');
  console.error('   puis clic droit sur votre serveur > « Copier l\'identifiant du serveur ».');
  process.exit(1);
}

const commands = [
  new SlashCommandBuilder()
    .setName('otarie')
    .setDescription('Le hub à citations du serveur 🦭')
    .addSubcommand((sub) =>
      sub
        .setName('ajouter')
        .setDescription('Enregistrer et publier une citation')
        .addStringOption((opt) =>
          opt
            .setName('citation')
            .setDescription('La citation à publier')
            .setRequired(true)
            .setMaxLength(1000),
        )
        .addStringOption((opt) =>
          opt
            .setName('auteur')
            .setDescription('Qui a dit cette citation ? (facultatif)')
            .setMaxLength(100),
        ),
    )
    .addSubcommand((sub) =>
      sub
        .setName('list')
        .setDescription('Recevoir la liste de toutes les citations en message privé'),
    )
    .addSubcommand((sub) =>
      sub.setName('random').setDescription('Tirer une citation au hasard'),
    ),
].map((cmd) => cmd.toJSON());

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once(Events.ClientReady, async () => {
  try {
    const guild = client.guilds.cache.get(GUILD_ID) ?? (await client.guilds.fetch(GUILD_ID));
    await guild.commands.set(commands);
    console.log(`✅ Commandes enregistrées sur le serveur « ${guild.name} » (${guild.id}).`);
    console.log('   /otarie ajouter | /otarie list | /otarie random');
  } catch (error) {
    console.error('❌ Échec de l\'enregistrement des commandes :', error);
    process.exitCode = 1;
  } finally {
    client.destroy();
  }
});

client.login(DISCORD_TOKEN);
