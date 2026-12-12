from __future__ import annotations

import logging
from pathlib import Path
import voluptuous as vol

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.helpers.aiohttp_client import async_get_clientsession
import homeassistant.helpers.config_validation as cv

from .const import CONF_CODE, CONF_HOST, DOMAIN

_LOGGER = logging.getLogger(__name__)

URL_BASE = f"/{DOMAIN}"
JS_FILENAME = "freebox-revolution-remote-card.js"

SERVICE_SEND_KEY = "send_key"
SERVICE_SCHEMA = vol.Schema(
    {
        vol.Required("key"): cv.string,
        vol.Optional("long", default=False): cv.boolean,
        vol.Optional("host"): cv.string,
    }
)


async def async_setup(hass: HomeAssistant, config: dict) -> bool:
    """Enregistre la carte Lovelace JS automatiquement au démarrage."""
    www_dir = Path(__file__).parent / "www"
    await hass.http.async_register_static_paths(
        [StaticPathConfig(URL_BASE, str(www_dir), cache_headers=False)]
    )
    add_extra_js_url(hass, f"{URL_BASE}/{JS_FILENAME}")
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Configure une instance du Freebox Player."""
    hass.data.setdefault(DOMAIN, {})
    hass.data[DOMAIN][entry.entry_id] = entry.data

    async def handle_send_key(call: ServiceCall) -> None:
        key = call.data["key"]
        long_press = call.data.get("long", False)
        target_host = call.data.get("host")

        entries = list(hass.data[DOMAIN].values())
        if not entries:
            _LOGGER.error("Aucun Freebox Player configuré.")
            return

        cfg = entries[0]
        if target_host:
            cfg = next((e for e in entries if e[CONF_HOST] == target_host), cfg)

        url = f"http://{cfg[CONF_HOST]}/pub/remote_control"
        params = {"code": cfg[CONF_CODE], "key": key}
        if long_press:
            params["long"] = "true"

        session = async_get_clientsession(hass)
        try:
            async with session.get(url, params=params, timeout=5) as resp:
                if resp.status != 200:
                    _LOGGER.warning("Erreur HTTP %s depuis le Freebox Player", resp.status)
        except Exception as err:
            _LOGGER.error("Impossible de joindre le Freebox Player (%s) : %s", cfg[CONF_HOST], err)

    if not hass.services.has_service(DOMAIN, SERVICE_SEND_KEY):
        hass.services.async_register(
            DOMAIN, SERVICE_SEND_KEY, handle_send_key, schema=SERVICE_SCHEMA
        )

    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Décharge l'intégration."""
    hass.data[DOMAIN].pop(entry.entry_id, None)
    if not hass.data[DOMAIN]:
        hass.services.async_remove(DOMAIN, SERVICE_SEND_KEY)
    return True
