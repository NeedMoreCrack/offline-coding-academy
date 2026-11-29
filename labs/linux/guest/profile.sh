export TERM=xterm-256color
export LANG=C.UTF-8
export PS1='\u@oca-linux:\w\$ '
if [ -n "$BASH_VERSION" ] && [ -t 0 ]; then
  printf '\nOCA_GUEST_READY user=%s\n' "$(id -un)"
fi
