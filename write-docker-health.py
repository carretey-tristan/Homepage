#!/usr/bin/env python3
"""Publish Docker and HTTP checks for the dashboard once per minute."""
import datetime
import http.client
import json
import os
from pathlib import Path
import subprocess

services = {
    'gluetun': ('gluetun', None),
    'maintainerr': ('maintainerr', None),
    'prowlarr': ('prowlarr', 9696),
    'npm': ('nginx-proxy-manager', 81),
    'ittools': ('it-tools', 80),
    'portainer': ('portainer', 9000),
}
inspect_format = (
    '{{.State.Status}} {{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}}'
    '{{range .NetworkSettings.Networks}}{{if .IPAddress}} {{.IPAddress}}{{end}}{{end}}'
)


def http_probe(addresses, port):
    error = 'Interface HTTP injoignable'
    for address in addresses:
        connection = http.client.HTTPConnection(address, port, timeout=3)
        try:
            connection.request('GET', '/')
            code = connection.getresponse().status
            if 200 <= code < 400 or code in (401, 403):
                return None
            error = f'Interface HTTP en erreur ({code})'
        except (OSError, http.client.HTTPException):
            pass
        finally:
            connection.close()
    return error


def check(container, port):
    try:
        result = subprocess.run(
            ['/usr/bin/docker', 'inspect', '--format', inspect_format, container],
            capture_output=True, text=True, timeout=8, check=True,
        )
        state, health, *addresses = result.stdout.strip().split()
    except (OSError, ValueError, subprocess.SubprocessError):
        return {'status': 'unknown', 'health': 'unknown'}

    snapshot = {'status': state, 'health': health}
    if state == 'running' and health in ('none', 'healthy') and port is not None:
        error = http_probe(addresses, port)
        snapshot['health'] = 'unhealthy' if error else 'healthy'
        if error:
            snapshot['error'] = error
    return snapshot


def publish():
    folder = Path(__file__).resolve().parent / 'host-status'
    folder.mkdir(exist_ok=True)
    for name, (container, port) in services.items():
        snapshot = check(container, port)
        snapshot['checkedAt'] = datetime.datetime.now(datetime.timezone.utc).isoformat()
        temporary = folder / f'{name}.json.tmp'
        temporary.write_text(json.dumps(snapshot), encoding='utf-8')
        os.chmod(temporary, 0o644)
        temporary.replace(folder / f'{name}.json')


if __name__ == '__main__':
    publish()
