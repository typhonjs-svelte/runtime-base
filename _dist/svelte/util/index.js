import { isRecord, assertObject, isObject } from '@typhonjs-svelte/runtime-base/util/object';
import { CrossRealm } from '@typhonjs-svelte/runtime-base/util/realm';
import { unmount } from 'svelte';

/**
 * Provides utilities to verify and parse {@link TJSSvelte.Config} configuration objects.
 */
class APIConfig {
    constructor() {
        throw new Error('APIConfig constructor: This is a static class and should not be constructed.');
    }
    /**
     * Validates `config` argument whether it is a valid {@link TJSSvelte.Config.Dynamic} or
     * {@link TJSSvelte.Config.Standard} configuration object suitable for parsing by
     * {@link TJSSvelte.API.Config.parseConfig}.
     *
     * @param config - The potential config object to validate.
     *
     * @param [options] - Options.
     *
     * @param [options.raiseException=false] - If validation fails raise an exception.
     *
     * @returns Is the config a valid TJSSvelte.Config.Dynamic or TJSSvelte.Config.Standard configuration object.
     *
     * @throws {TypeError}  Any validation error when `raiseException` is enabled.
     */
    static isConfig(config, { raiseException = false } = {}) {
        if (!isRecord(config)) {
            if (raiseException) {
                throw new TypeError(`TJSSvelte.config.isConfig error: 'config' is not an object.`);
            }
            return false;
        }
        if (!TJSSvelte.util.isComponent(config.class)) {
            if (raiseException) {
                throw new TypeError(`TJSSvelte.config.isConfig error: 'config.class' is not a Svelte component constructor.`);
            }
            return false;
        }
        return true;
    }
    /**
     * Validates `config` argument whether it is a valid {@link TJSSvelte.Config.Embed} configuration object
     * suitable for directly mounting via the `<svelte:component>` directive.
     *
     * @param config - The potential config object to validate.
     *
     * @param [options] - Options.
     *
     * @param [options.raiseException=false] - If validation fails raise an exception.
     *
     * @returns Is the config a valid TJSSvelte.Config.Embed configuration object.
     *
     * @throws {TypeError}  Any validation error when `raiseException` is enabled.
     */
    static isConfigEmbed(config, { raiseException = false } = {}) {
        if (!isRecord(config)) {
            if (raiseException) {
                throw new TypeError(`TJSSvelte.config.isConfigEmbed error: 'config' is not an object.`);
            }
            return false;
        }
        if (!TJSSvelte.util.isComponent(config.class)) {
            if (raiseException) {
                throw new TypeError(`TJSSvelte.config.isConfigEmbed error: 'config.class' is not a Svelte component constructor.`);
            }
            return false;
        }
        if (config.props !== void 0 && !isRecord(config.props)) {
            if (raiseException) {
                throw new TypeError(`TJSSvelte.config.isConfigEmbed error: 'config.props' is not an object.`);
            }
            return false;
        }
        return true;
    }
    /**
     * Parses a TyphonJS Svelte dynamic or standard config object ensuring that the class specified is a Svelte
     * component, loads any dynamic defined `context` or `props` preparing the config object for loading into the
     * Svelte component.
     *
     * @param config - Svelte config object.
     *
     * @param [options] - Options.
     *
     * @param [options.contextExternal] - When true any context data provided will be loaded into `#external`
     *        context separating it from any internal context created by the component.
     *
     * @param [options.thisArg] - `This` reference to set for invoking any `context` or `props` defined as
     *        functions for {@link Config.Dynamic} configuration objects.
     *
     * @returns The processed Svelte config object turned with parsed `props` & `context` converted into the format
     *          supported by Svelte.
     */
    static parseConfig(config, { contextExternal = false, thisArg = void 0 } = {}) {
        assertObject(config, `TJSSvelte.config.parseConfig - 'config' is not an object:\n${JSON.stringify(config)}.`);
        if (!TJSSvelte.util.isComponent(config.class)) {
            throw new TypeError(`TJSSvelte.config.parseConfig - 'class' is not a Svelte component constructor for config:\n${JSON.stringify(config)}.`);
        }
        if (config.intro !== void 0 && typeof config.intro !== 'boolean') {
            throw new TypeError(`TJSSvelte.config.parseConfig - 'intro' is not a boolean for config:\n${JSON.stringify(config)}.`);
        }
        if (config.target !== void 0 && !CrossRealm.browser.isElement(config.target) &&
            !CrossRealm.browser.isShadowRoot(config.target) && !CrossRealm.browser.isDocumentFragment(config.target)) {
            throw new TypeError(`TJSSvelte.config.parseConfig - 'target' is not a Element, ShadowRoot, or DocumentFragment for config:\n${JSON.stringify(config)}.`);
        }
        if (config.anchor !== void 0 && !CrossRealm.browser.isElement(config.anchor) &&
            !CrossRealm.browser.isShadowRoot(config.anchor) && !CrossRealm.browser.isDocumentFragment(config.anchor)) {
            throw new TypeError(`TJSSvelte.config.parseConfig - 'anchor' is not a string, Element for config:\n${JSON.stringify(config)}.`);
        }
        if (config.context !== void 0 && typeof config.context !== 'function' && !isRecord(config.context)) {
            throw new TypeError(`TJSSvelte.config.parseConfig - 'context' is not a function or object for config:\n${JSON.stringify(config)}.`);
        }
        const svelteConfig = { ...config };
        let context = {};
        // If a context callback function is provided then invoke it with `this` being the Foundry app.
        // If an object is returned it adds the entries to external context.
        if (typeof svelteConfig.context === 'function') {
            const contextFunc = svelteConfig.context;
            delete svelteConfig.context;
            const result = contextFunc.call(thisArg);
            if (isRecord(result)) {
                context = { ...result };
            }
            else {
                throw new Error(`TJSSvelte.config.parseConfig - 'context' is a function that did not return an object for config:\n${JSON.stringify(config)}`);
            }
        }
        else if (isRecord(svelteConfig.context)) {
            context = svelteConfig.context;
            delete svelteConfig.context;
        }
        // If a props is a function then invoke it with `this` being the Foundry app.
        // If an object is returned set it as the props.
        svelteConfig.props = this.#processProps(svelteConfig.props, thisArg, config);
        if (contextExternal) {
            svelteConfig.context = new Map();
            svelteConfig.context.set('#external', context);
        }
        else {
            svelteConfig.context = new Map(Object.entries(context));
        }
        return svelteConfig;
    }
    // Internal implementation ----------------------------------------------------------------------------------------
    /**
     * Processes Svelte props. Potentially props can be a function to invoke with `thisArg`.
     *
     * @param props - Svelte props.
     *
     * @param thisArg - `This` reference to set for invoking any props function.
     *
     * @param config - Svelte config
     *
     * @returns Svelte props.
     */
    static #processProps(props, thisArg, config) {
        // If a props is a function then invoke it with `this` being the Foundry app.
        // If an object is returned set it as the props.
        if (typeof props === 'function') {
            const result = props.call(thisArg);
            if (isRecord(result)) {
                return result;
            }
            else {
                throw new Error(`TJSSvelte.config.parseConfig - 'props' is a function that did not return an object for config:\n${JSON.stringify(config)}`);
            }
        }
        else if (isRecord(props)) {
            return props;
        }
        else if (props !== void 0) {
            throw new Error(`TJSSvelte.config.parseConfig - 'props' is not a function or an object for config:\n${JSON.stringify(config)}`);
        }
        return {};
    }
}
Object.seal(APIConfig);

/**
 * Various utilities to duck type / detect Svelte components and run outro transition while destroying a component
 * externally.
 */
class APIUtil {
    /** Tracks subscriptions by the shared Svelte HMR reactive source identity. */
    static #hmrSubscriptions = new WeakMap();
    constructor() {
        throw new Error('APIUtil constructor: This is a static class and should not be constructed.');
    }
    /**
     * Performs basic validation of a potential Svelte component type.
     *
     * @remarks
     * Svelte 5 does not expose a runtime discriminator for compiled component functions. This check does not guarantee
     * that the provided function is a valid Svelte component.
     *
     * @param comp - Data to check as a potential Svelte component.
     *
     * @returns Whether the provided data is a function.
     */
    static isComponent(comp) {
        if (typeof comp !== 'function') {
            return false;
        }
        // Exclude async functions, generators, etc.
        if (Object.prototype.toString.call(comp) !== '[object Function]') {
            return false;
        }
        // Exclude classes, arrow functions, bound functions, etc.
        const descriptor = Object.getOwnPropertyDescriptor(comp, 'prototype');
        if (descriptor?.writable !== true) {
            return false;
        }
        // Svelte 5 components receive an anchor and optionally props.
        return comp.length === 1 || comp.length === 2;
    }
    /**
     * Provides basic duck typing to determine if the provided function is a Svelte 5 HMR component wrapper.
     *
     * @param comp - Data to check as a HMR component.
     *
     * @returns Whether basic duck typing succeeds.
     */
    static isHMRProxy(comp) {
        return APIUtil.isComponent(comp) && APIUtil.#getHMRMetadata(comp) !== void 0;
    }
    /**
     * Runs outro transition then unmounts Svelte component.
     *
     * @param instance - A Svelte component.
     *
     * @returns Promise returned after outro transition completed and component unmounted.
     */
    static async outroAndUnmount(instance) {
        if (instance === void 0 || instance === null) {
            return Promise.resolve();
        }
        return unmount(instance, { outro: true });
    }
    /**
     * Subscribes to HMR replacement of the given Svelte component function.
     *
     * @remarks
     * This relies on private Svelte HMR metadata. Notifications are deferred to a microtask after the native HMR
     * update; this is not a formal guarantee that asynchronous component rendering has completed.
     *
     * Interception persists after the last subscription is removed so that subsequent HMR generations remain
     * tracked and new subscriptions can be registered with the original component function.
     *
     * @param comp - Svelte component function.
     *
     * @param callback - Post-replacement callback.
     *
     * @returns Unsubscribe function or undefined if HMR metadata is unavailable.
     */
    static subscribeHMR(comp, callback) {
        if (typeof callback !== 'function') {
            throw new TypeError(`'callback' is not a function.`);
        }
        const metadata = APIUtil.#getHMRMetadata(comp);
        if (!metadata) {
            return void 0;
        }
        const source = metadata.current;
        let subscriptions = APIUtil.#hmrSubscriptions.get(source);
        // Only install interception once per component lineage.
        if (!subscriptions) {
            subscriptions = new Set();
            APIUtil.#interceptHMR(metadata, subscriptions);
            APIUtil.#hmrSubscriptions.set(source, subscriptions);
        }
        // Each registration has its own identity even when the same callback is subscribed multiple times.
        const subscription = { callback };
        const activeSubscriptions = subscriptions;
        activeSubscriptions.add(subscription);
        return () => { activeSubscriptions.delete(subscription); };
    }
    // Internal implementation ----------------------------------------------------------------------------------------
    /**
     * Gets the HMR metadata associated with a Svelte 5 component function.
     *
     * @param comp - Data to check.
     *
     * @returns HMR metadata, if available.
     */
    static #getHMRMetadata(comp) {
        if (typeof comp !== 'function') {
            return void 0;
        }
        for (const symbol of Object.getOwnPropertySymbols(comp)) {
            if (symbol.description !== 'hmr') {
                continue;
            }
            const metadata = Reflect.get(comp, symbol);
            if (isObject(metadata) &&
                'fn' in metadata && typeof metadata.fn === 'function' &&
                'update' in metadata && typeof metadata.update === 'function' &&
                'current' in metadata && isObject(metadata.current)) {
                return metadata;
            }
        }
        return void 0;
    }
    /**
     * Intercepts the native Svelte HMR update function and transfers interception to successive HMR metadata objects.
     *
     * @param metadata - Svelte HMR metadata.
     *
     * @param subscriptions - Shared subscriptions for the component lineage.
     */
    static #interceptHMR(metadata, subscriptions) {
        const originalUpdate = metadata.update;
        const interceptedUpdate = function (incoming) {
            // Execute the native Svelte update before inspecting the incoming metadata.
            originalUpdate.call(this, incoming);
            const nextMetadata = APIUtil.#getHMRMetadata(incoming);
            // Svelte transfers the original reactive source to the incoming metadata during the native update.
            if (nextMetadata && nextMetadata !== metadata && nextMetadata.current === metadata.current) {
                APIUtil.#interceptHMR(nextMetadata, subscriptions);
                // Restore the outgoing metadata without overwriting any subsequent third-party modification.
                if (metadata.update === interceptedUpdate) {
                    metadata.update = originalUpdate;
                }
            }
            if (subscriptions.size === 0) {
                return;
            }
            // New subscriptions registered after dispatch should not receive this notification.
            const pending = [...subscriptions];
            queueMicrotask(() => {
                for (const subscription of pending) {
                    // Skip subscriptions removed before notification, including removals by another callback.
                    if (!subscriptions.has(subscription)) {
                        continue;
                    }
                    try {
                        subscription.callback();
                    }
                    catch (err) {
                        console.error('TRL HMR callback failed:', err);
                    }
                }
            });
        };
        metadata.update = interceptedUpdate;
    }
}
Object.seal(APIUtil);

/**
 * Provides utilities to verify and parse {@link TJSSvelte.Config} configuration objects and general verification of
 * Svelte components.
 */
class TJSSvelte {
    constructor() {
        throw new Error('TJSSvelte constructor: This is a static class and should not be constructed.');
    }
    static get config() { return APIConfig; }
    /**
     * @returns The utility API.
     */
    static get util() { return APIUtil; }
}
Object.seal(TJSSvelte);

export { TJSSvelte };
//# sourceMappingURL=index.js.map
