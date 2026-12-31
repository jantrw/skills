# Release build

We ran the same recorded inputs with creation numbers and the existing dispatcher in both builds. Both passed the move, replace, type and undo checks. The compact build has no auxiliary index.

| Replacement batch                       |  Compact |  Indexed |
| --------------------------------------- | -------: | -------: |
| 5,000 marks, wall time                  |   6.8 ms |   6.7 ms |
| 5,000 marks, reserved after replacement | 2.38 MiB | 5.16 MiB |
| 1,000 marks, reserved after replacement |  304 KiB |  664 KiB |

The indexed array retained its capacity after clearing all marks. Ten identical cycles showed no further growth. We haven't captured ordinary editing sessions.
