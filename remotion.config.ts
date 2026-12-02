/**
 * Remotion CLI + Studio configuration.
 *
 * Video defaults are the documentary standard: 1920x1080, 30 fps, H.264 MP4
 * with AAC audio so the output plays everywhere without transcoding.
 *
 * All options: https://remotion.dev/docs/config
 */
import { Config } from "@remotion/cli/config";

// --- Video ---------------------------------------------------------------
Config.setVideoImageFormat("png");
Config.setCodec("h264");
Config.setPixelFormat("yuv420p");
Config.setCrf(18);
Config.setX264Preset("medium");
Config.setGopSize(60);

// --- Audio ---------------------------------------------------------------
Config.setAudioCodec("aac");
Config.setAudioBitrate("192k");
Config.setEnforceAudioTrack(false);

// --- Rendering -----------------------------------------------------------
Config.setConcurrency(null); // let Remotion pick based on CPU
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
Config.setDelayRenderTimeoutInMilliseconds(60000);

// --- Browser -------------------------------------------------------------
// ANGLE is the most reliable WebGL backend on Windows, required for Three.js.
Config.setChromiumOpenGlRenderer("angle");

// --- Bundler -------------------------------------------------------------
Config.setRspack(true);
