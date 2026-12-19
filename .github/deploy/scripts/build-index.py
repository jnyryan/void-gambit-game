#!/usr/bin/env python3
"""Regenerate games/index.json from every games/<id>/game.json.

Two modes (standard library only; the aws CLI is used in bucket mode):
  build-index.py --bucket BUCKET [--dry-run]   read game.json files from S3, upload games/index.json
  build-index.py --local DIR                    read DIR/games/*/game.json, write DIR/games/index.json

Invalid game.json files are skipped with a warning, never fatal.
"""
import argparse
import datetime
import json
import os
import re
import subprocess
import sys

ID_RE = re.compile(r"^[a-z0-9](?:[a-z0-9-]{1,38})[a-z0-9]$")
CACHE = "public, max-age=60, must-revalidate"


def aws(*args, stdin=None):
    return subprocess.run(["aws", *args], input=stdin, check=True,
                          capture_output=True).stdout


def check(game, folder):
    gid = game.get("id")
    if not isinstance(gid, str) or not ID_RE.match(gid):
        return "bad id"
    if gid != folder:
        return "id %r does not match folder %r" % (gid, folder)
    if not isinstance(game.get("name"), str) or not game["name"].strip():
        return "missing name"
    if game.get("path") != "/games/%s/" % gid:
        return "path must be /games/%s/" % gid
    return None


def merge(items):
    games = []
    for folder, raw in items:
        try:
            game = json.loads(raw)
            if not isinstance(game, dict):
                raise ValueError("not an object")
            problem = check(game, folder)
        except ValueError as e:
            problem = "invalid JSON (%s)" % e
        if problem:
            print("warning: skipping games/%s/game.json: %s" % (folder, problem), file=sys.stderr)
            continue
        games.append(game)
    games.sort(key=lambda g: g["name"].casefold())
    now = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    return json.dumps({"generatedAt": now, "games": games}, indent=2, ensure_ascii=False) + "\n"


def from_local(root):
    base = os.path.join(root, "games")
    items = []
    for folder in sorted(os.listdir(base)):
        p = os.path.join(base, folder, "game.json")
        if os.path.isfile(p):
            with open(p, encoding="utf-8") as f:
                items.append((folder, f.read()))
    return items


def from_bucket(bucket):
    out = aws("s3api", "list-objects-v2", "--bucket", bucket, "--prefix", "games/",
              "--query", "Contents[].Key", "--output", "json").decode()
    keys = json.loads(out) or []
    items = []
    for key in keys:
        m = re.match(r"^games/([^/]+)/game\.json$", key)
        if m:
            raw = aws("s3", "cp", "s3://%s/%s" % (bucket, key), "-").decode("utf-8")
            items.append((m.group(1), raw))
    return items


def main():
    ap = argparse.ArgumentParser()
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--bucket")
    g.add_argument("--local")
    ap.add_argument("--dry-run", action="store_true", help="print the result, upload nothing")
    a = ap.parse_args()

    if a.local:
        text = merge(from_local(a.local))
        with open(os.path.join(a.local, "games", "index.json"), "w", encoding="utf-8") as f:
            f.write(text)
        print("wrote %s/games/index.json" % a.local)
        return
    text = merge(from_bucket(a.bucket))
    if a.dry_run:
        print(text)
        return
    aws("s3", "cp", "-", "s3://%s/games/index.json" % a.bucket,
        "--cache-control", CACHE, "--content-type", "application/json",
        stdin=text.encode("utf-8"))
    print("uploaded s3://%s/games/index.json" % a.bucket)


if __name__ == "__main__":
    main()
