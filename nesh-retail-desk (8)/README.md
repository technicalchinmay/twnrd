
# Nesh Retail Desk - Desktop Command Center

A high-performance retail management system optimized for Windows.

## Production Build (.exe)

To convert this code into a standalone Windows application:

1.  **Install Node.js**: Ensure you have Node.js installed on your system.
2.  **Install Dependencies**: Run `npm install` in your project folder.
3.  **Build the App**:
    ```bash
    npm run electron:build
    ```
4.  **Find the Installer**: Once complete, look in the `dist-electron` folder for `NeshRetailDesk_Setup_1.3.0.exe`.

## Development

If you want to run the app in development mode with hot-reloading:

1.  Start the dev environment:
    ```bash
    npm run electron:dev
    ```

## Performance & Optimization
- **Hardware Acceleration**: Enabled for smooth UI transitions.
- **Debounced Storage**: Data is saved to local storage with an 800ms debounce to prevent disk lag.
- **Ready-to-Show**: Utilizes Electron's native event lifecycle to ensure zero white flashes on startup.
