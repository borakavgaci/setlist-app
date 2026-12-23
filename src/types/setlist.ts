import { Song } from "./song";

export type Setlist = {
  id: number;
  title: string;
  songs: Song[];
};

export type SetlistDetails = {
  id: number;
  title: string;
  owner_id: string;
}