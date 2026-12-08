define([], () => {
    'use strict';

    $.breezemap.__register('bss_configurable_control', 'Bss_Simpledetailconfigurable/js/configurable_control');

    // $.trim is available since Breeze 2.33 only.
    if (!$.trim) {
        $.trim = (text) => text == null ? '' : `${text}`.trim();
    }

    /**
     * Cash doesn't support `$(location)`: `$(location).attr('href')` and
     * `$(window.location).attr('hash')` return undefined. In _RenderControls
     * this throws "Cannot read properties of undefined (reading 'split')",
     * so swatches are never rendered on configurable products.
     *
     * The methods below are copies of Bss_Simpledetailconfigurable 1.5.6
     * that read `location` directly. They replace the "Required patches"
     * previously listed in README.
     */
    $.mixinSuper('bss_configurable_control', {
        _ResetVideo: function () {
            //
        },

        _RenderControls: function () {
            if (this.options.jsonModuleConfig['meta_data'] > 0) {
                this.options.jsonChildProduct['meta_data']['meta_title'] =
                    (this.options.jsonChildProduct['meta_data']['meta_title'] == null) ?
                        document.title :
                        this.options.jsonChildProduct['meta_data']['meta_title'];

                this.options.jsonChildProduct['meta_data']['meta_description'] =
                    (this.options.jsonChildProduct['meta_data']['meta_description'] == null) ?
                        $('head meta[name="description"]').attr('content') :
                        this.options.jsonChildProduct['meta_data']['meta_description'];

                if ($('head meta[name="keywords"]').length > 0 && this.options.jsonChildProduct['meta_data']['meta_keyword'] == null) {
                    this.options.jsonChildProduct['meta_data']['meta_keyword'] = $('head meta[name="keywords"]').attr('content');
                }
            }

            var url = location.href;

            if (url.split('+').pop() === 'sdcp-redirect') {
                window.paramRedirect = url.split('+').slice(0, -1);
                window.paramRedirect.shift();
            }

            if (!this.options.jsonModuleConfig.cpwd) {
                // Bss calls the parent here: Magento_Swatches/js/swatch-renderer
                $.mage.SwatchRenderer._proto.prototype._RenderControls.call(this);
            } else {
                this.optionsMap = {};
            }

            this._ResetDesc(this.options.jsonModuleConfig.desc);
            this._UpdateActiveTab();
            this._UpdateSelected(this.options, this);
        },

        _UpdateActiveTab: function () {
            $('.data.item.title').removeClass('active');
            $('.data.item.content').css('display', 'none');

            if (window.location.hash == '') {
                $('.data.item.title:not(.' + this.options.sdcp_classes.hiddenTab + ')').first().addClass('active');
                $('.data.item.content:not(.' + this.options.sdcp_classes.hiddenTab + ')').first().css('display', 'block');
            }
        },

        _UpdateSelected: function ($options, $widget) {
            var config = $options.jsonModuleConfig,
                data = $options.jsonChildProduct,
                customUrl = location.href.replace(config.url_suffix, ''),
                selectedAttr = customUrl.split('+');

            if (data['is_ajax_load'] > 0) {
                $widget.mediaInit = true;
            }

            selectedAttr.shift();

            if (window.paramRedirect) {
                this._preselectByUrl(config, window.paramRedirect);
            } else if (!this.options.jsonModuleConfig.cpwd) {
                if (config['url'] > 0 && selectedAttr.length > 0) {
                    this._preselectByUrl(config, selectedAttr);
                } else {
                    this.options.jsonChildProduct.url = customUrl;
                    this._preselectByConfig(config, data);
                }
            }

            this.mediaInit = true;
        },

        _UpdateCustomTab: function (data) {
            var productId = data.entity;

            if (undefined === productId) {
                return;
            }

            $('div.data.item.title').each(function (idx, elem) {
                var triggerIds = $(elem).attr('data-trigger');

                // Ignore data-trigger values that are not product ids (see 3bbeb7d)
                if (undefined === triggerIds || !triggerIds.match(/^[\d,]+$/)) {
                    return;
                }

                if (triggerIds.split(',').indexOf(productId) !== -1) {
                    if (!$(elem).is(':visible')) {
                        $(elem).removeClass('bss-tab-hidden').show();
                    }
                } else {
                    if ($(elem).hasClass('active')) {
                        $(elem).removeClass('active');
                        $(elem).siblings('div.data.item.title').first().addClass('active');
                        $(elem).siblings('div.data.item.content').css({ 'display': 'none' });
                        $(elem).siblings('div.data.item.content').first().css({ 'display': 'block' });
                    }

                    $(elem).hide();
                }
            });
        }
    });
});
