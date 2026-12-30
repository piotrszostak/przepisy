---
dlaczego: Zwykła karta następnej sesji nie ma pytać dwa razy, a start sesji poza projektem (inny folder, chmura, inny komputer) dalej ma pytać.
---

```json
{
  "permissions": {
    "ask": [
      "mcp__ccd_session__start_session(cwd:*)",
      "mcp__ccd_session__start_session(target:cloud)",
      "mcp__ccd_session__start_session(target:ssh)",
      "mcp__ccd_session__start_session(host:*)",
      "mcp__ccd_session__start_session(preset:*)",
      "mcp__ccd_session__start_session(environment:*)",
      "mcp__ccd_session__start_session(repository:*)"
    ]
  }
}
```

Uwaga dla edytora: to pierwsza połowa zmiany. Po wgraniu trzeba jeszcze usunąć z listy `permissions.ask` dwa stare wpisy: `mcp__ccd_session__start_session` i `mcp__ccd_session_mgmt__get_session`. Dopóki zostają, okno zgody pojawia się przy każdej karcie sesji.
