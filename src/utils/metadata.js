import { parseBlob } from "music-metadata";

export const extractMetadata = async (file) => {
  try {
    const metadata = await parseBlob(file);

    const common = metadata.common;

    let artworkBlob = null;

    if (
      common.picture &&
      common.picture.length > 0
    ) {
      const picture = common.picture[0];

      artworkBlob = new Blob(
        [picture.data],
        {
          type: picture.format,
        }
      );
    }

    return {
      title:
        common.title ||
        file.name.replace(/\.[^/.]+$/, ""),

      artist:
        common.artist ||
        "Unknown Artist",

      album:
        common.album ||
        "Unknown Album",

      year:
        common.year || null,

      artworkBlob,
    };
  } catch (error) {
    console.error(
      `Metadata error for ${file.name}:`,
      error
    );

    return {
      title: file.name.replace(
        /\.[^/.]+$/,
        ""
      ),

      artist: "Unknown Artist",
      album: "Unknown Album",
      year: null,
      artworkBlob: null,
    };
  }
};