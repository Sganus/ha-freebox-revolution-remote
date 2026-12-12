from __future__ import annotations

from typing import Any
import voluptuous as vol

from homeassistant import config_entries
from homeassistant.data_entry_flow import FlowResult

from .const import CONF_CODE, CONF_HOST, DEFAULT_HOST, DOMAIN


class FreeboxRemoteConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Gestion de la configuration via l'interface Home Assistant."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        errors: dict[str, str] = {}

        if user_input is not None:
            host = user_input[CONF_HOST].strip()
            code = user_input[CONF_CODE].strip()

            if not host:
                errors[CONF_HOST] = "invalid_host"
            elif not code.isdigit() or len(code) < 4:
                errors[CONF_CODE] = "invalid_code"
            else:
                await self.async_set_unique_id(f"{host}_{code}")
                self._abort_if_unique_id_configured()
                return self.async_create_entry(
                    title=f"Freebox Player ({host})",
                    data={CONF_HOST: host, CONF_CODE: code},
                )

        schema = vol.Schema(
            {
                vol.Required(CONF_HOST, default=DEFAULT_HOST): str,
                vol.Required(CONF_CODE): str,
            }
        )

        return self.async_show_form(
            step_id="user",
            data_schema=schema,
            errors=errors,
        )
