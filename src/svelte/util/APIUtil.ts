import { unmount }            from 'svelte';

import { isObject }           from '#runtime/util/object';

import type { Component }     from 'svelte';
import type { Unsubscriber }  from 'svelte/store';

/**
 * Various utilities to duck type / detect Svelte components and run outro transition while destroying a component
 * externally.
 */
abstract class APIUtil
{
   /** Tracks subscriptions by the shared Svelte HMR reactive source identity. */
   static #hmrSubscriptions: WeakMap<object, Set<HMRSubscription>> = new WeakMap();

   private constructor()
   {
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
   static isComponent(comp: unknown): comp is Component<any>
   {
      if (typeof comp !== 'function') { return false; }

      // Exclude async functions, generators, etc.
      if (Object.prototype.toString.call(comp) !== '[object Function]') { return false; }

      // Exclude classes, arrow functions, bound functions, etc.
      const descriptor = Object.getOwnPropertyDescriptor(comp, 'prototype');

      if (descriptor?.writable !== true) { return false; }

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
   static isHMRProxy(comp: unknown): boolean
   {
      return APIUtil.isComponent(comp) && APIUtil.#getHMRMetadata(comp) !== void 0;
   }

   /**
    * Runs outro transition then unmounts Svelte component.
    *
    * @param instance - A Svelte component.
    *
    * @returns Promise returned after outro transition completed and component unmounted.
    */
   static async outroAndUnmount(instance: Component<any>): Promise<void>
   {
      if (instance === void 0 || instance === null) { return Promise.resolve(); }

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
   static subscribeHMR(comp: Component<any>, callback: () => void): Unsubscriber | undefined
   {
      if (typeof callback !== 'function') { throw new TypeError(`'callback' is not a function.`); }

      const metadata = APIUtil.#getHMRMetadata(comp);

      if (!metadata) { return void 0; }

      const source = metadata.current;

      let subscriptions = APIUtil.#hmrSubscriptions.get(source);

      // Only install interception once per component lineage.
      if (!subscriptions)
      {
         subscriptions = new Set();

         APIUtil.#interceptHMR(metadata, subscriptions);

         APIUtil.#hmrSubscriptions.set(source, subscriptions);
      }

      // Each registration has its own identity even when the same callback is subscribed multiple times.
      const subscription: HMRSubscription = { callback };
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
   static #getHMRMetadata(comp: unknown): HMRMetadata | undefined
   {
      if (typeof comp !== 'function') { return void 0; }

      for (const symbol of Object.getOwnPropertySymbols(comp))
      {
         if (symbol.description !== 'hmr') { continue; }

         const metadata: unknown = Reflect.get(comp, symbol);

         if (isObject(metadata) &&
            'fn' in metadata && typeof metadata.fn === 'function' &&
            'update' in metadata && typeof metadata.update === 'function' &&
            'current' in metadata && isObject(metadata.current))
         {
            return metadata as HMRMetadata;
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
   static #interceptHMR(metadata: HMRMetadata, subscriptions: Set<HMRSubscription>): void
   {
      const originalUpdate = metadata.update;

      const interceptedUpdate: HMRMetadata['update'] = function(this: HMRMetadata, incoming: Component<any>): void
      {
         // Execute the native Svelte update before inspecting the incoming metadata.
         originalUpdate.call(this, incoming);

         const nextMetadata = APIUtil.#getHMRMetadata(incoming);

         // Svelte transfers the original reactive source to the incoming metadata during the native update.
         if (nextMetadata && nextMetadata !== metadata && nextMetadata.current === metadata.current)
         {
            APIUtil.#interceptHMR(nextMetadata, subscriptions);

            // Restore the outgoing metadata without overwriting any subsequent third-party modification.
            if (metadata.update === interceptedUpdate) { metadata.update = originalUpdate; }
         }

         if (subscriptions.size === 0) { return; }

         // New subscriptions registered after dispatch should not receive this notification.
         const pending = [...subscriptions];

         queueMicrotask(() =>
         {
            for (const subscription of pending)
            {
               // Skip subscriptions removed before notification, including removals by another callback.
               if (!subscriptions.has(subscription)) { continue; }

               try
               {
                  subscription.callback();
               }
               catch (err)
               {
                  console.error('TRL HMR callback failed:', err);
               }
            }
         });
      };

      metadata.update = interceptedUpdate;
   }
}

/**
 * Structural representation of the private Svelte 5 HMR metadata associated with a component wrapper.
 */
interface HMRMetadata
{
   /** The original component implementation for this HMR generation. */
   fn: Component<any>;

   /** Opaque reactive source shared between successive HMR generations. */
   current: object;

   /** Native update function invoked by the compiler-generated HMR acceptance callback. */
   update(this: HMRMetadata, incoming: Component<any>): void;
}

/** An independent registration for a component HMR notification. */
interface HMRSubscription
{
   callback: () => void;
}

Object.seal(APIUtil);

export { APIUtil };
