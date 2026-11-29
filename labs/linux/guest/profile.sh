export TERM=xterm-256color
export LANG=C.UTF-8
export PS1='\u@oca-linux:\w\$ '
if [ -n "$BASH_VERSION" ] && [ -t 0 ]; then
  if uid=$(id -u) && user=$(id -un) && { [ "$uid:$user" = '1000:student' ] || [ "$uid:$user" = '0:root' ]; }; then
    printf '\nOCA_GUEST_READY user=%s\n' "$user"
  else
    printf '\nOCA_GUEST_FAILED: invalid shell identity\n'
    exit 1
  fi
fi
