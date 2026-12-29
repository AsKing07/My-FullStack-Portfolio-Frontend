import type { ReactNode } from 'react';
import {
  AlertTriangle,
  Archive,
  BookOpen,
  CalendarClock,
  Database,
  ExternalLink,
  HardDrive,
  KeyRound,
  ShieldCheck,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card_component';
import { Badge } from '@/components/ui/badge_component';
import CodeBlock from '@/components/dashboard/documentation/CodeBlock';

const BACKEND_REPO = 'https://github.com/AsKing07/My-FullStack-Portfolio-Backend';
const BACKUP_WORKFLOW_URL = `${BACKEND_REPO}/actions/workflows/backup.yml`;
const BACKUP_DOC_URL = `${BACKEND_REPO}/blob/main/docs/sauvegardes.md`;

const TOC: { id: string; label: string }[] = [
  { id: 'sauvegarde-en-bref', label: 'En bref' },
  { id: 'sauvegarde-fonctionnement', label: 'Ce que fait chaque sauvegarde' },
  { id: 'sauvegarde-mise-en-place', label: 'Mise en place' },
  { id: 'sauvegarde-recuperer', label: 'Récupérer et déchiffrer' },
  { id: 'sauvegarde-lire', label: 'Lire sans restaurer' },
  { id: 'sauvegarde-restaurer', label: 'Restaurer en production' },
  { id: 'sauvegarde-uploads', label: 'Fichiers uploadés' },
  { id: 'sauvegarde-tests', label: 'Tests de restauration' },
];

const SECRETS: { name: string; description: ReactNode }[] = [
  {
    name: 'BACKUP_DATABASE_URL',
    description: (
      <>
        Même valeur que <code>DATABASE_URL</code> en production (Doppler <code>portfolio-back/prd</code>), au format{' '}
        <code>mysql://utilisateur:motdepasse@hôte:3306/base</code>.
      </>
    ),
  },
  {
    name: 'BACKUP_PASSPHRASE',
    description: (
      <>
        Phrase de chiffrement de 24 caractères au moins, générée et rangée dans <strong>Bitwarden</strong>. Sans
        elle, aucune sauvegarde n&apos;est lisible, y compris par vous.
      </>
    ),
  },
  {
    name: 'R2_ENDPOINT',
    description: (
      <>
        Adresse « S3 API » du compte Cloudflare, sans le nom du bucket :{' '}
        <code>https://&lt;compte&gt;.r2.cloudflarestorage.com</code>.
      </>
    ),
  },
  { name: 'R2_BUCKET', description: <>Bucket R2 privé dédié au portfolio (par exemple <code>portfolio-backups</code>).</> },
  {
    name: 'R2_ACCESS_KEY_ID / R2_SECRET_ACCESS_KEY',
    description: <>Jeton R2 « Object Read &amp; Write » limité à ce seul bucket.</>,
  },
];

const RESTORE_TESTS: { date: string; subject: string; result: string }[] = [
  {
    date: '2026-12-29',
    subject: 'Export phpMyAdmin manuel du 2026-12-27',
    result: '19 tables, mêmes nombres de lignes que la production, 18 clés étrangères',
  },
  {
    date: '2026-12-29',
    subject: 'Chaîne complète du workflow rejouée en local (dump, restauration, chiffrement, déchiffrement)',
    result: '19 tables identiques',
  },
];

function SubSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 space-y-3">
      <h3 className="text-lg font-semibold">{title}</h3>
      {children}
    </section>
  );
}

function Callout({ tone = 'info', children }: { tone?: 'info' | 'warning'; children: ReactNode }) {
  const styles =
    tone === 'warning'
      ? 'border-orange-500/40 bg-orange-500/10'
      : 'border-blue-500/40 bg-blue-500/10';
  return (
    <div className={`flex gap-3 rounded-md border p-3 text-sm ${styles}`}>
      {tone === 'warning' ? (
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" aria-hidden="true" />
      ) : (
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" aria-hidden="true" />
      )}
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function SummaryTile({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="rounded-md border p-4 space-y-2">
      <p className="flex items-center gap-2 font-medium">
        {icon}
        {title}
      </p>
      <div className="text-sm text-muted-foreground space-y-1">{children}</div>
    </div>
  );
}

export default function DocumentationPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BookOpen className="w-6 h-6" />
          Documentation
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Fonctionnement technique du portfolio et procédures d&apos;exploitation. Aucune valeur secrète ne figure ici :
          seulement où la trouver (Doppler, Bitwarden, secrets GitHub).
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="w-5 h-5" />
            Sauvegarde et restauration
          </CardTitle>
          <CardDescription>
            Base de production <code>u611341706_portfolio</code> (MariaDB 12.3.4 chez Hostinger) et fichiers uploadés
            (disque persistant Render).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <nav aria-label="Sommaire de la section" className="rounded-md border p-4">
            <p className="mb-2 text-sm font-medium">Sommaire</p>
            <ol className="grid gap-1 text-sm sm:grid-cols-2">
              {TOC.map((item, index) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} className="text-blue-600 hover:underline dark:text-blue-400">
                    {index + 1}. {item.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <SubSection id="sauvegarde-en-bref" title="1. En bref">
            <div className="grid gap-4 md:grid-cols-3">
              <SummaryTile icon={<CalendarClock className="h-4 w-4" />} title="Base de données">
                <p>Copiée chaque jour à 3 h 23 UTC par un workflow GitHub Actions.</p>
                <p>Chaque copie est restaurée à titre de test, puis chiffrée.</p>
              </SummaryTile>
              <SummaryTile icon={<Archive className="h-4 w-4" />} title="Conservation">
                <p>90 jours dans GitHub (artefacts).</p>
                <p>Historique plus long dans Cloudflare R2.</p>
              </SummaryTile>
              <SummaryTile icon={<HardDrive className="h-4 w-4" />} title="Fichiers uploadés">
                <p>Copie automatique du disque Render toutes les 24 h, gardée au moins 7 jours.</p>
              </SummaryTile>
            </div>
            <Callout tone="warning">
              <p>
                La même base sert à la production <strong>et</strong> au développement local : une erreur en local
                touche la production. C&apos;est une raison de plus de garder ces sauvegardes en état de marche.
              </p>
            </Callout>
          </SubSection>

          <SubSection id="sauvegarde-fonctionnement" title="2. Ce que fait chaque sauvegarde">
            <ol className="list-decimal pl-5 text-sm text-muted-foreground space-y-2">
              <li>
                <strong className="text-foreground">Dump</strong> de toute la base avec <code>mariadb-dump</code>, à la
                même version que le serveur. La copie est cohérente, sans bloquer le site.
              </li>
              <li>
                <strong className="text-foreground">Test de restauration</strong> : le dump est rechargé dans une
                MariaDB jetable, et le nombre exact de lignes de chaque table est comparé à la production. Au moindre
                écart, l&apos;exécution échoue. Une sauvegarde inutilisable se voit donc tout de suite.
              </li>
              <li>
                <strong className="text-foreground">Compression et chiffrement</strong> : gzip, puis AES-256 avec la
                phrase <code>BACKUP_PASSPHRASE</code>. Le fichier en clair est effacé aussitôt.
              </li>
              <li>
                <strong className="text-foreground">Conservation</strong>, toujours chiffrée :
                <ul className="list-disc pl-5 mt-1 space-y-1">
                  <li>
                    artefact GitHub <code>portfolio-backup-&lt;n&gt;</code>, 90 jours ;
                  </li>
                  <li>
                    Cloudflare R2, objet <code>portfolio/&lt;année&gt;/portfolio-&lt;AAAA-MM-JJ&gt;.sql.gz.gpg</code>,
                    dont la taille est vérifiée après l&apos;envoi.
                  </li>
                </ul>
              </li>
            </ol>
            <Callout>
              <p>
                <strong>Alerte</strong> : si une exécution échoue, GitHub envoie un e-mail. Il arrive rarement qu&apos;une
                écriture pendant la sauvegarde (un message de contact, par exemple) fausse la comparaison. Dans ce cas,
                relancez le workflow avant de conclure.
              </p>
              <p>
                <strong>Copie à la demande</strong> : page du workflow → <em>Run workflow</em>.
              </p>
            </Callout>
            <div className="flex flex-wrap gap-3 text-sm">
              <a
                href={BACKUP_WORKFLOW_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-blue-600 hover:underline dark:text-blue-400"
              >
                Page du workflow et des copies <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={BACKUP_DOC_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-blue-600 hover:underline dark:text-blue-400"
              >
                Procédure de référence (docs/sauvegardes.md) <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </SubSection>

          <SubSection id="sauvegarde-mise-en-place" title="3. Mise en place (une seule fois)">
            <p className="text-sm text-muted-foreground">
              Dans le dépôt backend sur GitHub → <em>Settings → Secrets and variables → Actions → New repository
              secret</em> :
            </p>
            <div className="overflow-x-auto rounded-md border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left">
                  <tr>
                    <th scope="col" className="px-3 py-2 font-medium">
                      <span className="flex items-center gap-1">
                        <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                        Secret
                      </span>
                    </th>
                    <th scope="col" className="px-3 py-2 font-medium">
                      Contenu
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {SECRETS.map((secret) => (
                    <tr key={secret.name} className="border-t align-top">
                      <td className="px-3 py-2 whitespace-nowrap">
                        <code>{secret.name}</code>
                      </td>
                      <td className="px-3 py-2 text-muted-foreground">{secret.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
              <li>
                Côté Cloudflare : R2 → <em>Create bucket</em> (privé), puis une règle de durée de vie sur le préfixe{' '}
                <code>portfolio/</code>, puis <em>Manage API tokens</em> → un jeton limité à ce bucket.
              </li>
              <li>
                Les secrets R2 sont facultatifs. Tant qu&apos;ils manquent, seule la copie GitHub est conservée, et un
                avertissement le signale.
              </li>
              <li>
                La planification ne tourne qu&apos;une fois le workflow présent sur la branche <code>main</code>.
              </li>
            </ul>
          </SubSection>

          <SubSection id="sauvegarde-recuperer" title="4. Récupérer et déchiffrer une sauvegarde">
            <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
              <li>
                <strong className="text-foreground">90 derniers jours</strong> : page du workflow → l&apos;exécution
                voulue → <em>Artifacts</em>. C&apos;est un zip, à dézipper.
              </li>
              <li>
                <strong className="text-foreground">Historique</strong> : Cloudflare → R2 → bucket du portfolio →{' '}
                <code>portfolio/&lt;année&gt;/</code> → <em>Download</em>.
              </li>
            </ul>
            <p className="text-sm text-muted-foreground">
              Déchiffrer avec la phrase rangée dans Bitwarden. <code>gpg</code> et <code>gzip</code> sont fournis avec
              Git pour Windows. Lancer les commandes dans le dossier du fichier :
            </p>
            <CodeBlock
              label="PowerShell"
              code={`& "C:\\Program Files\\Git\\usr\\bin\\gpg.exe" --batch --passphrase-fd 0 -o portfolio.sql.gz -d portfolio-<AAAA-MM-JJ>.sql.gz.gpg`}
            />
            <p className="text-sm text-muted-foreground">
              La commande attend la phrase : collez-la, Entrée, puis <kbd>Ctrl</kbd>+<kbd>Z</kbd> et encore Entrée. Elle
              n&apos;apparaît ainsi ni dans la commande ni dans l&apos;historique.
            </p>
            <CodeBlock label="PowerShell" code={`& "C:\\Program Files\\Git\\usr\\bin\\gzip.exe" -d portfolio.sql.gz`} />
            <Callout tone="warning">
              <p>
                <code>portfolio.sql</code> est en clair et contient des données personnelles (messages de contact,
                compte admin). Supprimez-le dès qu&apos;il ne sert plus.
              </p>
            </Callout>
          </SubSection>

          <SubSection id="sauvegarde-lire" title="5. Lire une sauvegarde sans restaurer">
            <p className="text-sm text-muted-foreground">
              Charger le fichier dans une MariaDB <strong>jetable</strong> avec Docker, puis l&apos;interroger en SQL :
            </p>
            <CodeBlock
              label="PowerShell : démarrer la base jetable"
              code={`docker run -d --name portfolio-lecture -e MARIADB_ROOT_PASSWORD=lecture -e MARIADB_DATABASE=lecture -v "\${PWD}:/backup:ro" mariadb:12.3.4`}
            />
            <CodeBlock
              label="PowerShell : charger la sauvegarde (après quelques secondes)"
              code={`docker exec portfolio-lecture sh -c "mariadb -uroot -plecture lecture < /backup/portfolio.sql"`}
            />
            <CodeBlock
              label="PowerShell : ouvrir une console SQL"
              code="docker exec -it portfolio-lecture mariadb -uroot -plecture lecture"
            />
            <CodeBlock
              label="PowerShell : toujours nettoyer ensuite"
              code="docker rm -f -v portfolio-lecture; Remove-Item portfolio.sql"
            />
          </SubSection>

          <SubSection id="sauvegarde-restaurer" title="6. Restaurer en production (après un incident)">
            <Callout tone="warning">
              <p>
                Action lourde. Le dump commence chaque table par <code>DROP TABLE IF EXISTS</code> : l&apos;importer dans
                une base remplace ses tables.
              </p>
            </Callout>
            <ol className="list-decimal pl-5 text-sm text-muted-foreground space-y-2">
              <li>
                <strong className="text-foreground">Sauvegarder d&apos;abord l&apos;état actuel</strong>, même abîmé :
                page du workflow → <em>Run workflow</em>. Une restauration ratée doit pouvoir être annulée.
              </li>
              <li>Récupérer et déchiffrer la sauvegarde voulue (section 4).</li>
              <li>
                Choisir la cible :
                <ul className="list-disc pl-5 mt-1 space-y-1">
                  <li>
                    <Badge variant="secondary" className="mr-1">
                      Le plus sûr
                    </Badge>
                    créer une base neuve dans hPanel → Bases de données → MySQL, y importer la sauvegarde, puis pointer{' '}
                    <code>DATABASE_URL</code> dessus (Doppler <code>portfolio-back/prd</code>, synchronisé avec Render)
                    et redéployer. L&apos;ancienne base reste intacte pour comparer ;
                  </li>
                  <li>
                    sur place : importer dans <code>u611341706_portfolio</code>.
                  </li>
                </ul>
              </li>
              <li>
                Importer par <strong className="text-foreground">phpMyAdmin</strong> (hPanel → Bases de données →
                phpMyAdmin → la base → <em>Importer</em>), avec <code>portfolio.sql</code> ou directement{' '}
                <code>portfolio.sql.gz</code>. Ou bien en ligne de commande ; le mot de passe est demandé au clavier :
              </li>
            </ol>
            <CodeBlock
              label="PowerShell"
              code={`docker run --rm -it -v "\${PWD}:/work" -w /work mariadb:12.3.4 sh -c "mariadb -h <hôte> -u <utilisateur> -p <base> < portfolio.sql"`}
            />
            <ol start={5} className="list-decimal pl-5 text-sm text-muted-foreground space-y-2">
              <li>
                Vérifier : <code>https://api.charbelsnn.com/api/projects</code> renvoie les projets, la connexion au
                dashboard fonctionne, les derniers messages de contact sont là.
              </li>
              <li>Supprimer les fichiers en clair.</li>
            </ol>
            <CodeBlock label="PowerShell" code="Remove-Item portfolio.sql, portfolio.sql.gz" />
          </SubSection>

          <SubSection id="sauvegarde-uploads" title="7. Fichiers uploadés (/var/uploads)">
            <p className="text-sm text-muted-foreground">
              Les images et PDF envoyés depuis le dashboard sont sur le disque persistant Render, pas dans la base. Render
              prend automatiquement une copie du disque toutes les 24 h, gardée au moins 7 jours. Pour la restaurer :
              dashboard Render → service backend → <em>Disks</em>.
            </p>
            <Callout tone="warning">
              <p>
                C&apos;est tout le disque qui revient à l&apos;état de la copie : les fichiers ajoutés depuis sont perdus.
                Il n&apos;existe pas encore de copie de ces fichiers hors de Render.
              </p>
            </Callout>
          </SubSection>

          <SubSection id="sauvegarde-tests" title="8. Historique des tests de restauration">
            <div className="overflow-x-auto rounded-md border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left">
                  <tr>
                    <th scope="col" className="px-3 py-2 font-medium">
                      Date
                    </th>
                    <th scope="col" className="px-3 py-2 font-medium">
                      Sauvegarde testée
                    </th>
                    <th scope="col" className="px-3 py-2 font-medium">
                      Résultat
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {RESTORE_TESTS.map((test) => (
                    <tr key={`${test.date}-${test.subject}`} className="border-t align-top">
                      <td className="px-3 py-2 whitespace-nowrap">{test.date}</td>
                      <td className="px-3 py-2 text-muted-foreground">{test.subject}</td>
                      <td className="px-3 py-2">
                        <Badge className="bg-green-600 hover:bg-green-600/80 mr-1">Réussi</Badge>
                        <span className="text-muted-foreground">{test.result}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm text-muted-foreground">
              Conseil : refaire un test de restauration complet (section 5) une fois par trimestre, et l&apos;ajouter
              ici.
            </p>
          </SubSection>
        </CardContent>
      </Card>
    </div>
  );
}
