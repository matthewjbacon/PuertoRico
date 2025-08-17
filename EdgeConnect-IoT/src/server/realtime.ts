import { EventEmitter } from 'events';
import { Device } from '@/types';

export type RealtimeEvents =
  | { type: 'device:created'; device: Device }
  | { type: 'device:updated'; device: Device }
  | { type: 'device:deleted'; device: Device }
  | { type: 'device:status_changed'; device: Device };

class RealtimeBus extends EventEmitter {
  public publish(event: RealtimeEvents): void {
    this.emit(event.type, event);
  }
}

export const realtime = new RealtimeBus();

export default realtime;


