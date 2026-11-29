ARG ALPINE_IMAGE=alpine:3.24.4
FROM ${ALPINE_IMAGE} AS guest
RUN test "$(apk --print-arch)" = x86 && apk add --no-cache alpine-base busybox-suid bash coreutils findutils grep sed gawk nano vim git procps iproute2 util-linux
RUN adduser -D -u 1000 -s /bin/bash student && sed -i 's/^root:[^:]*:/root:!:/' /etc/shadow && mkdir -p /dev /proc /sys /tmp /run /var/tmp && chmod 1777 /tmp /var/tmp && apk info -vv > /apk-installed.txt
COPY init /init
COPY profile.sh /etc/profile.d/oca.sh
RUN chmod 755 /init
FROM ${ALPINE_IMAGE} AS builder
RUN test "$(apk --print-arch)" = x86 && apk add --no-cache python3
COPY --from=guest / /guest/
COPY archive.py /archive.py
RUN mkdir /out && cp /guest/apk-installed.txt /out/apk-installed.txt && python3 /archive.py /guest /out/initramfs.cpio.gz
FROM scratch
COPY --from=builder /out/ /
