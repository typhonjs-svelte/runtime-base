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
   private constructor()
   {
      throw new Error('APIUtil constructor: This is a static class and should not be constructed.');
   }

   /**
    * Gets the HMR metadata associated with a Svelte 5 component function.
    *
    * @param comp - Data to check.
    *
    * @returns HMR metadata, if available.
    */
   static getHMRMetadata(comp: Component<any>): object | undefined
   {
      if (typeof comp !== 'function') { return void 0; }

      for (const symbol of Object.getOwnPropertySymbols(comp))
      {
         if (symbol.description !== 'hmr') { continue; }

         const metadata = comp[symbol];

         if (metadata !== null && typeof metadata === 'object' && typeof metadata.fn === 'function' &&
          typeof metadata.update === 'function' && metadata.current !== null && typeof metadata.current === 'object')
         {
            return metadata;
         }
      }

      return void 0;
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
    * Provides basic duck typing to determine if the provided object is a HMR ProxyComponent instance or class.
    *
    * @param {unknown}  comp - Data to check as a HMR proxy component.
    *
    * @returns {boolean} Whether basic duck typing succeeds.
    */
   static isHMRProxy(comp: unknown): boolean
   {
      if (!APIUtil.isComponent(comp)) { return false; }

      let result = false;

      for (const symbol of Object.getOwnPropertySymbols(comp))
      {
         if (symbol.description !== 'hmr') { continue; }

         const metadata = comp[symbol];

         if (isObject(metadata) && typeof metadata.fn === 'function' && typeof metadata.update === 'function')
         {
            result = true;
            break;
         }
      }

      return result;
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
    * @param comp - Svelte component function.
    *
    * @param callback - Post-replacement callback.
    *
    * @returns Unsubscribe function.
    */
   static subscribeHMR(comp: Component<any>, callback: () => void): Unsubscriber | undefined
   {
      const metadata = APIUtil.getHMRMetadata(comp);
   }
}

Object.seal(APIUtil);

export { APIUtil };
