# gate/ — verification scripts

`livevs.sh <tag>` — compares every file the app loads on the LIVE site against the
same file in the given git tag (md5, byte for byte) and prints OK/DIFF per file.

    bash gate/livevs.sh v3791

Mandatory before and after every publish: the report carries the full table and
DIFF must be zero. Kept in the repo (not /tmp) so it survives a sandbox rebuild.
