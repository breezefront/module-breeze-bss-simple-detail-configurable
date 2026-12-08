# Bss Simple Details on Configurable Product Breeze Frontend Integration

Integration done for the module version 1.5.3, tested with 1.5.6

## Installation

```bash
composer require swissup/module-breeze-bss-simple-detail-configurable
bin/magento module:enable Swissup_BreezeBssSimpleDetailConfigurable
```

## Configuration

Please disable the _Ajax Load Detail_ option since it's not supported.

`Bss_Simpledetailconfigurable/js/configurable_control.js` doesn't need to be
patched anymore: the methods that rely on jQuery-only APIs (`$(location)`)
are overridden in `view/frontend/web/js/configurable_control.js`.
