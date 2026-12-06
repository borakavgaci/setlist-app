import { Song } from "./song"

export type Setlist = {
    id: number;
    title: string;
    songs: Song[];
}