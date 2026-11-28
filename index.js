import 'dotenv/config';
import {
  Client,
  GatewayIntentBits,
  Events,
  EmbedBuilder,
  MessageFlags,
} from 'discord.js';
import { addQuote, getById, getAllQuotes, getRandomQuote, countQuotes } from './db.js';

const { DISCORD_TOKEN } = process.env;

if (!DISCORD_TOKEN) {
  console.error('❌ DISCORD_TOKEN manquant : copiez .env.example en .env et remplissez-le.');
  process.exit(1);
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

const COLOR = 0x2c7da0;

function formatDate(iso) {
  return new Date(`${iso.replace(' ', 'T')}Z`).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function buildQuoteEmbed(quote, extraFooter = '') {
  const description = quote.author
    ? `**« ${quote.text} »**\n— *${quote.author}*`
    : `**« ${quote.text} »**`;
  return new EmbedBuilder()
    .setColor(COLOR)
    .setDescription(description)
    .setFooter({
      text: `Soumise par ${quote.submitted_by_name} • #${quote.id}${extraFooter} • ${formatDate(quote.created_at)}`,
    })
    .setTimestamp(new Date(`${quote.created_at.replace(' ', 'T')}Z`));
}

async function handleAjouter(interaction) {
  const text = interaction.options.getString('citation', true);
  const author = interaction.options.getString('auteur') ?? null;
  const submittedById = interaction.user.id;
  const submittedByName =
    interaction.member?.displayName ?? interaction.user.globalName ?? interaction.user.username;

  const id = addQuote({ text, author, submittedById, submittedByName });
  const quote = getById(id);

  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  try {
    await interaction.channel.send({ embeds: [buildQuoteEmbed(quote)] });
    await interaction.editReply({ content: 'Citation enregistrée et publiée 🦭' });
  } catch (error) {
    console.error('Erreur lors de la publication :', error);
    await interaction.editReply({
      content: '⚠️ Citation enregistrée, mais la publication dans le salon a échoué.',
    });
  }
}

function chunkQuotes(quotes) {
  const chunks = [];
  let current = [];
  let length = 0;
  for (const q of quotes) {
    const line = `**#${q.id}** — « ${q.text} »${q.author ? ` *(${q.author})*` : ''} — par *${q.submitted_by_name}*`;
    if (length + line.length > 1800 && current.length > 0) {
      chunks.push(current);
      current = [];
      length = 0;
    }
    current.push(line);
    length += line.length;
  }
  if (current.length > 0) chunks.push(current);
  return chunks;
}

async function handleList(interaction) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  const total = countQuotes();
  if (total === 0) {
    await interaction.editReply({ content: 'Aucune citation enregistrée pour le moment 🌱' });
    return;
  }

  try {
    await interaction.editReply({ content: `Je vous envoie les ${total} citations en MP 🦭` });
    const chunks = chunkQuotes(getAllQuotes());
    for (const [i, lines] of chunks.entries()) {
      const header =
        chunks.length > 1
          ? `**Citations de l'Otarie en Chef** (${i + 1}/${chunks.length})\n`
          : '**Citations de l\'Otarie en Chef**\n';
      await interaction.user.send({ content: header + lines.join('\n') });
    }
  } catch (error) {
    console.error('Erreur lors de l\'envoi du MP :', error);
    await interaction.followUp({
      content: '⚠️ Je n\'ai pas pu vous envoyer de message privé. Vérifiez vos paramètres de confidentialité (MP du serveur autorisés).',
      flags: MessageFlags.Ephemeral,
    });
  }
}

async function handleRandom(interaction) {
  const quote = getRandomQuote();
  if (!quote) {
    await interaction.reply({
      content: 'Aucune citation enregistrée pour le moment 🌱',
      flags: MessageFlags.Ephemeral,
    });
    return;
  }
  await interaction.reply({ embeds: [buildQuoteEmbed(quote, ' • tirée au hasard')] });
}

client.once(Events.ClientReady, (c) => {
  console.log(`🦭 Otarie en Chef est connecté en tant que ${c.user.tag}`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand() || interaction.commandName !== 'otarie') return;

  try {
    switch (interaction.options.getSubcommand()) {
      case 'ajouter':
        await handleAjouter(interaction);
        break;
      case 'list':
        await handleList(interaction);
        break;
      case 'random':
        await handleRandom(interaction);
        break;
      default:
        await interaction.reply({ content: 'Sous-commande inconnue.', flags: MessageFlags.Ephemeral });
    }
  } catch (error) {
    console.error('Erreur d\'interaction :', error);
    if (interaction.isRepliable() && !interaction.deferred && !interaction.replied) {
      await interaction.reply({
        content: '⚠️ Une erreur est survenue. Réessayez plus tard.',
        flags: MessageFlags.Ephemeral,
      });
    }
  }
});

client.login(DISCORD_TOKEN);
