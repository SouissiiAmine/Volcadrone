#!/usr/bin/env python3
"""Envoie le site (dossier out/) sur l'hébergement OVH par SFTP.

Les vidéos (.mp4, .webm) ne sont pas envoyées : elles sont servies par
Cloudflare R2 (npm run media). Le mot de passe FTP d'OVH est demandé par
sftp à chaque lancement et n'est jamais enregistré.

    npm run deploy
"""

import os
import subprocess
import sys

HOST = os.environ.get("OVH_SFTP_HOST", "ftp.cluster121.hosting.ovh.net")
USER = os.environ.get("OVH_SFTP_USER", "volcadn")
REMOTE = os.environ.get("OVH_SFTP_DIR", "www")
LOCAL = "out"
SKIP = (".mp4", ".webm")


def main() -> None:
    only = sys.argv[1:]  # ex. : index.html .htaccess (sinon tout le site)
    if not os.path.isdir(LOCAL):
        sys.exit("Dossier out/ absent : lancez d'abord npm run build.")

    # Commandes sftp : un « - » devant ignore l'erreur (dossier déjà présent).
    # La page « Site en construction » d'OVH (index.html) ne peut pas être
    # écrasée directement : on la supprime d'abord.
    cmds = [f"cd {REMOTE}"] + ([] if only and "index.html" not in only else ['-rm "index.html"'])
    count = 0
    for base, dirs, files in os.walk(LOCAL):
        rel = os.path.relpath(base, LOCAL).replace(os.sep, "/")
        rel = "" if rel == "." else rel
        for d in sorted(dirs):
            cmds.append(f'-mkdir "{rel + "/" if rel else ""}{d}"')
        for f in sorted(files):
            target = f"{rel}/{f}" if rel else f
            if f.endswith(SKIP) or (only and target not in only):
                continue
            cmds.append(f'put "{os.path.join(base, f)}" "{target}"')
            count += 1
    cmds.append("bye")

    print(f"Envoi de {count} fichiers vers {USER}@{HOST}:{REMOTE}/")
    print("Tapez le mot de passe FTP d'OVH quand il est demandé.\n")
    run = subprocess.run(
        ["sftp", "-q", "-o", "StrictHostKeyChecking=accept-new", f"{USER}@{HOST}"],
        input="\n".join(cmds) + "\n",
        text=True,
    )
    if run.returncode:
        sys.exit("L'envoi a échoué.")
    print(f"\nTerminé : {count} fichiers en ligne.")


if __name__ == "__main__":
    main()
